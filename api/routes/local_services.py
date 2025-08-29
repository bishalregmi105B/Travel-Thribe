from flask import Blueprint, request, jsonify
from models import LocalService, ServicePlaceConnection, ServiceProvider, Place
from database import db
from routes.service_providers import token_required

local_services_bp = Blueprint('local_services', __name__)

@local_services_bp.route('/', methods=['GET'])
def get_local_services():
    """Get all local services with filters."""
    try:
        # Get query parameters
        service_type = request.args.get('service_type')
        category = request.args.get('category')
        price_range = request.args.get('price_range')
        place_id = request.args.get('place_id', type=int)
        min_rating = request.args.get('min_rating', type=float)
        max_price = request.args.get('max_price', type=float)
        pickup_available = request.args.get('pickup_available', type=bool)
        insurance_covered = request.args.get('insurance_covered', type=bool)
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)
        sort_by = request.args.get('sort_by', 'rating')  # rating, price, popularity
        
        # Build base query for verified services
        query = LocalService.query.filter_by(verification_status='Verified', is_active=True)
        
        # Apply filters
        if service_type:
            query = query.filter_by(service_type=service_type)
        if category:
            query = query.filter_by(category=category)
        if price_range:
            query = query.filter_by(price_range=price_range)
        if min_rating:
            query = query.filter(LocalService.average_rating >= min_rating)
        if max_price:
            query = query.filter(LocalService.base_price <= max_price)
        if pickup_available is not None:
            query = query.filter_by(pickup_available=pickup_available)
        if insurance_covered is not None:
            query = query.filter_by(insurance_covered=insurance_covered)
        
        # Filter by place relevance
        if place_id:
            query = query.join(ServicePlaceConnection).filter(
                ServicePlaceConnection.place_id == place_id
            )
        
        # Apply sorting
        if sort_by == 'price':
            query = query.order_by(LocalService.base_price.asc())
        elif sort_by == 'popularity':
            query = query.order_by(LocalService.total_bookings.desc())
        elif sort_by == 'relevance' and place_id:
            query = query.order_by(ServicePlaceConnection.relevance_score.desc())
        else:  # Default to rating
            query = query.order_by(LocalService.average_rating.desc())
        
        # Get total count
        total = query.count()
        
        # Apply pagination
        services = query.offset((page - 1) * per_page).limit(per_page).all()
        
        return jsonify({
            'services': [service.to_dict(include_relations=True) for service in services],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            },
            'filters_applied': {
                'service_type': service_type,
                'category': category,
                'price_range': price_range,
                'place_id': place_id,
                'min_rating': min_rating,
                'max_price': max_price,
                'pickup_available': pickup_available,
                'insurance_covered': insurance_covered,
                'sort_by': sort_by
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@local_services_bp.route('/<int:service_id>', methods=['GET'])
def get_local_service(service_id):
    """Get specific local service details."""
    try:
        service = LocalService.get_by_id(service_id)
        
        if not service:
            return jsonify({'error': 'Service not found'}), 404
        
        if not service.is_active:
            return jsonify({'error': 'Service is not available'}), 400
        
        return jsonify(service.to_dict(include_relations=True)), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@local_services_bp.route('/slug/<string:slug>', methods=['GET'])
def get_service_by_slug(slug):
    """Get service by slug."""
    try:
        service = LocalService.get_by_slug(slug)
        
        if not service:
            return jsonify({'error': 'Service not found'}), 404
        
        if not service.is_active:
            return jsonify({'error': 'Service is not available'}), 400
        
        return jsonify(service.to_dict(include_relations=True)), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@local_services_bp.route('/for-place/<int:place_id>', methods=['GET'])
def get_services_for_place(place_id):
    """Get services relevant to a specific place."""
    try:
        service_type = request.args.get('service_type')
        limit = request.args.get('limit', 10, type=int)
        
        # Verify place exists
        place = Place.get_by_id(place_id)
        if not place:
            return jsonify({'error': 'Place not found'}), 404
        
        services = LocalService.get_for_place(place_id, service_type)[:limit]
        
        return jsonify({
            'services': [service.to_dict(include_relations=True) for service in services],
            'place': {
                'id': place.id,
                'name': place.name,
                'slug': place.slug
            },
            'service_type': service_type
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@local_services_bp.route('/types', methods=['GET'])
def get_service_types():
    """Get available service types and categories."""
    try:
        # Get distinct service types and categories from database
        service_types = db.session.query(LocalService.service_type).distinct().filter_by(
            verification_status='Verified', is_active=True
        ).all()
        
        categories = db.session.query(LocalService.category).distinct().filter_by(
            verification_status='Verified', is_active=True
        ).filter(LocalService.category.isnot(None)).all()
        
        return jsonify({
            'service_types': [st[0] for st in service_types],
            'categories': [cat[0] for cat in categories if cat[0]]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@local_services_bp.route('/', methods=['POST'])
@token_required
def create_local_service(current_provider):
    """Create a new local service."""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['name', 'service_type', 'description']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400
        
        # Create service
        service = LocalService()
        service.provider_id = current_provider.id
        service.name = data['name']
        service.slug = data.get('slug', data['name'].lower().replace(' ', '-').replace('/', '-'))
        service.service_type = data['service_type']
        service.category = data.get('category')
        service.description = data['description']
        service.short_description = data.get('short_description')
        service.base_price = data.get('base_price')
        service.currency_code = data.get('currency_code', 'NPR')
        service.pricing_type = data.get('pricing_type', 'Per Person')
        service.price_range = data.get('price_range', 'Mid-range')
        service.duration_hours = data.get('duration_hours')
        service.max_capacity = data.get('max_capacity')
        service.min_advance_booking = data.get('min_advance_booking', 24)
        service.cancellation_policy = data.get('cancellation_policy')
        service.service_area = data.get('service_area', [])
        service.pickup_available = data.get('pickup_available', False)
        service.pickup_locations = data.get('pickup_locations', [])
        service.inclusions = data.get('inclusions', [])
        service.exclusions = data.get('exclusions', [])
        service.requirements = data.get('requirements', [])
        service.equipment_type = data.get('equipment_type')
        service.equipment_condition = data.get('equipment_condition', 'Good')
        service.brand = data.get('brand')
        service.available_days = data.get('available_days', [])
        service.seasonal_availability = data.get('seasonal_availability', [])
        service.contact_person = data.get('contact_person')
        service.phone = data.get('phone')
        service.email = data.get('email')
        service.whatsapp = data.get('whatsapp')
        service.safety_certifications = data.get('safety_certifications', [])
        service.insurance_covered = data.get('insurance_covered', False)
        
        service.save()
        
        return jsonify({
            'message': 'Service created successfully',
            'service': service.to_dict()
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@local_services_bp.route('/<int:service_id>', methods=['PUT'])
@token_required
def update_local_service(current_provider, service_id):
    """Update local service."""
    try:
        service = LocalService.get_by_id(service_id)
        
        if not service:
            return jsonify({'error': 'Service not found'}), 404
        
        if service.provider_id != current_provider.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        data = request.get_json()
        
        # Update allowed fields
        allowed_fields = [
            'name', 'slug', 'service_type', 'category', 'description', 'short_description',
            'base_price', 'currency_code', 'pricing_type', 'price_range', 'duration_hours',
            'max_capacity', 'min_advance_booking', 'cancellation_policy', 'service_area',
            'pickup_available', 'pickup_locations', 'inclusions', 'exclusions', 'requirements',
            'equipment_type', 'equipment_condition', 'brand', 'available_days', 'seasonal_availability',
            'contact_person', 'phone', 'email', 'whatsapp', 'safety_certifications', 'insurance_covered'
        ]
        
        for field in allowed_fields:
            if field in data:
                setattr(service, field, data[field])
        
        service.save()
        
        return jsonify({
            'message': 'Service updated successfully',
            'service': service.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@local_services_bp.route('/<int:service_id>', methods=['DELETE'])
@token_required
def delete_local_service(current_provider, service_id):
    """Delete local service."""
    try:
        service = LocalService.get_by_id(service_id)
        
        if not service:
            return jsonify({'error': 'Service not found'}), 404
        
        if service.provider_id != current_provider.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        service.delete()
        
        return jsonify({'message': 'Service deleted successfully'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@local_services_bp.route('/my-services', methods=['GET'])
@token_required
def get_my_services(current_provider):
    """Get services owned by current provider."""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)
        
        total = len(current_provider.services)
        services = current_provider.services[(page-1)*per_page:page*per_page]
        
        return jsonify({
            'services': [service.to_dict(include_relations=True) for service in services],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@local_services_bp.route('/<int:service_id>/connect-place', methods=['POST'])
@token_required
def connect_place(current_provider, service_id):
    """Connect service to a place."""
    try:
        service = LocalService.get_by_id(service_id)
        
        if not service:
            return jsonify({'error': 'Service not found'}), 404
        
        if service.provider_id != current_provider.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        data = request.get_json()
        place_id = data.get('place_id')
        relevance_score = data.get('relevance_score', 5.0)
        connection_type = data.get('connection_type', 'Related Activity')
        
        if not place_id:
            return jsonify({'error': 'place_id is required'}), 400
        
        # Check if place exists
        place = Place.get_by_id(place_id)
        if not place:
            return jsonify({'error': 'Place not found'}), 404
        
        # Check if connection already exists
        existing_connection = ServicePlaceConnection.query.filter_by(
            service_id=service_id,
            place_id=place_id
        ).first()
        
        if existing_connection:
            return jsonify({'error': 'Connection already exists'}), 400
        
        # Create connection
        connection = ServicePlaceConnection()
        connection.service_id = service_id
        connection.place_id = place_id
        connection.relevance_score = relevance_score
        connection.connection_type = connection_type
        
        db.session.add(connection)
        db.session.commit()
        
        return jsonify({
            'message': 'Place connected successfully',
            'connection': connection.to_dict()
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
