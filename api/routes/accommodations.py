from flask import Blueprint, request, jsonify
from models import Accommodation, AccommodationPlaceConnection, ServiceProvider, Place
from database import db
from routes.service_providers import token_required

accommodations_bp = Blueprint('accommodations', __name__)

@accommodations_bp.route('/', methods=['GET'])
def get_accommodations():
    """Get all accommodations with filters."""
    try:
        # Get query parameters
        accommodation_type = request.args.get('accommodation_type')
        city_id = request.args.get('city_id', type=int)
        price_range = request.args.get('price_range')
        place_id = request.args.get('place_id', type=int)
        max_distance = request.args.get('max_distance', 50, type=int)
        min_rating = request.args.get('min_rating', type=float)
        max_price = request.args.get('max_price', type=float)
        amenities = request.args.getlist('amenities')  # Multiple amenities
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)
        sort_by = request.args.get('sort_by', 'rating')  # rating, price, distance
        
        # Build base query for verified accommodations
        query = Accommodation.query.filter_by(verification_status='Verified', is_active=True)
        
        # Apply filters
        if accommodation_type:
            query = query.filter_by(accommodation_type=accommodation_type)
        if city_id:
            query = query.filter_by(city_id=city_id)
        if price_range:
            query = query.filter_by(price_range=price_range)
        if min_rating:
            query = query.filter(Accommodation.average_rating >= min_rating)
        if max_price:
            query = query.filter(Accommodation.price_per_night <= max_price)
        
        # Filter by amenities (if accommodation has JSON amenities field)
        if amenities:
            for amenity in amenities:
                # This would need proper JSON querying based on your database
                pass  # Implement JSON array filtering based on your DB
        
        # Filter by distance to place
        if place_id:
            query = query.join(AccommodationPlaceConnection).filter(
                AccommodationPlaceConnection.place_id == place_id,
                AccommodationPlaceConnection.distance_km <= max_distance
            )
        
        # Apply sorting
        if sort_by == 'price':
            query = query.order_by(Accommodation.price_per_night.asc())
        elif sort_by == 'distance' and place_id:
            query = query.order_by(AccommodationPlaceConnection.distance_km.asc())
        else:  # Default to rating
            query = query.order_by(Accommodation.average_rating.desc())
        
        # Get total count
        total = query.count()
        
        # Apply pagination
        accommodations = query.offset((page - 1) * per_page).limit(per_page).all()
        
        return jsonify({
            'accommodations': [acc.to_dict(include_relations=True) for acc in accommodations],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            },
            'filters_applied': {
                'accommodation_type': accommodation_type,
                'city_id': city_id,
                'price_range': price_range,
                'place_id': place_id,
                'max_distance': max_distance if place_id else None,
                'min_rating': min_rating,
                'max_price': max_price,
                'sort_by': sort_by
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@accommodations_bp.route('/<int:accommodation_id>', methods=['GET'])
def get_accommodation(accommodation_id):
    """Get specific accommodation details."""
    try:
        accommodation = Accommodation.get_by_id(accommodation_id)
        
        if not accommodation:
            return jsonify({'error': 'Accommodation not found'}), 404
        
        if not accommodation.is_active:
            return jsonify({'error': 'Accommodation is not available'}), 400
        
        return jsonify(accommodation.to_dict(include_relations=True)), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@accommodations_bp.route('/slug/<string:slug>', methods=['GET'])
def get_accommodation_by_slug(slug):
    """Get accommodation by slug."""
    try:
        accommodation = Accommodation.get_by_slug(slug)
        
        if not accommodation:
            return jsonify({'error': 'Accommodation not found'}), 404
        
        if not accommodation.is_active:
            return jsonify({'error': 'Accommodation is not available'}), 400
        
        return jsonify(accommodation.to_dict(include_relations=True)), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@accommodations_bp.route('/near-place/<int:place_id>', methods=['GET'])
def get_accommodations_near_place(place_id):
    """Get accommodations near a specific place."""
    try:
        max_distance = request.args.get('max_distance', 50, type=int)
        limit = request.args.get('limit', 10, type=int)
        
        # Verify place exists
        place = Place.get_by_id(place_id)
        if not place:
            return jsonify({'error': 'Place not found'}), 404
        
        accommodations = Accommodation.get_near_place(place_id, max_distance)[:limit]
        
        return jsonify({
            'accommodations': [acc.to_dict(include_relations=True) for acc in accommodations],
            'place': {
                'id': place.id,
                'name': place.name,
                'slug': place.slug
            },
            'max_distance_km': max_distance
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@accommodations_bp.route('/', methods=['POST'])
@token_required
def create_accommodation(current_provider):
    """Create a new accommodation."""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['name', 'accommodation_type', 'description']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400
        
        # Create accommodation
        accommodation = Accommodation()
        accommodation.provider_id = current_provider.id
        accommodation.name = data['name']
        accommodation.slug = data.get('slug', data['name'].lower().replace(' ', '-').replace('/', '-'))
        accommodation.accommodation_type = data['accommodation_type']
        accommodation.description = data['description']
        accommodation.short_description = data.get('short_description')
        accommodation.address = data.get('address')
        accommodation.city_id = data.get('city_id')
        accommodation.state_id = data.get('state_id')
        accommodation.country_id = data.get('country_id', 1)  # Default to Nepal
        accommodation.latitude = data.get('latitude')
        accommodation.longitude = data.get('longitude')
        accommodation.price_per_night = data.get('price_per_night')
        accommodation.currency_code = data.get('currency_code', 'NPR')
        accommodation.price_range = data.get('price_range', 'Mid-range')
        accommodation.total_rooms = data.get('total_rooms')
        accommodation.max_guests = data.get('max_guests')
        accommodation.amenities = data.get('amenities', [])
        
        # Set facilities
        facilities = [
            'has_wifi', 'has_parking', 'has_restaurant', 'has_room_service',
            'has_laundry', 'has_ac', 'has_hot_water', 'pet_friendly', 'has_generator'
        ]
        for facility in facilities:
            setattr(accommodation, facility, data.get(facility, False))
        
        accommodation.phone = data.get('phone')
        accommodation.email = data.get('email')
        accommodation.website = data.get('website')
        
        accommodation.save()
        
        return jsonify({
            'message': 'Accommodation created successfully',
            'accommodation': accommodation.to_dict()
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@accommodations_bp.route('/<int:accommodation_id>', methods=['PUT'])
@token_required
def update_accommodation(current_provider, accommodation_id):
    """Update accommodation."""
    try:
        accommodation = Accommodation.get_by_id(accommodation_id)
        
        if not accommodation:
            return jsonify({'error': 'Accommodation not found'}), 404
        
        if accommodation.provider_id != current_provider.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        data = request.get_json()
        
        # Update allowed fields
        allowed_fields = [
            'name', 'slug', 'accommodation_type', 'description', 'short_description',
            'address', 'city_id', 'state_id', 'latitude', 'longitude',
            'price_per_night', 'currency_code', 'price_range', 'total_rooms',
            'max_guests', 'amenities', 'phone', 'email', 'website',
            'has_wifi', 'has_parking', 'has_restaurant', 'has_room_service',
            'has_laundry', 'has_ac', 'has_hot_water', 'pet_friendly', 'has_generator'
        ]
        
        for field in allowed_fields:
            if field in data:
                setattr(accommodation, field, data[field])
        
        accommodation.save()
        
        return jsonify({
            'message': 'Accommodation updated successfully',
            'accommodation': accommodation.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@accommodations_bp.route('/<int:accommodation_id>', methods=['DELETE'])
@token_required
def delete_accommodation(current_provider, accommodation_id):
    """Delete accommodation."""
    try:
        accommodation = Accommodation.get_by_id(accommodation_id)
        
        if not accommodation:
            return jsonify({'error': 'Accommodation not found'}), 404
        
        if accommodation.provider_id != current_provider.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        accommodation.delete()
        
        return jsonify({'message': 'Accommodation deleted successfully'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@accommodations_bp.route('/my-accommodations', methods=['GET'])
@token_required
def get_my_accommodations(current_provider):
    """Get accommodations owned by current provider."""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)
        
        total = len(current_provider.accommodations)
        accommodations = current_provider.accommodations[(page-1)*per_page:page*per_page]
        
        return jsonify({
            'accommodations': [acc.to_dict(include_relations=True) for acc in accommodations],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@accommodations_bp.route('/<int:accommodation_id>/connect-place', methods=['POST'])
@token_required
def connect_place(current_provider, accommodation_id):
    """Connect accommodation to a place."""
    try:
        accommodation = Accommodation.get_by_id(accommodation_id)
        
        if not accommodation:
            return jsonify({'error': 'Accommodation not found'}), 404
        
        if accommodation.provider_id != current_provider.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        data = request.get_json()
        place_id = data.get('place_id')
        distance_km = data.get('distance_km')
        travel_time_minutes = data.get('travel_time_minutes')
        transportation_method = data.get('transportation_method', 'Car')
        
        if not place_id:
            return jsonify({'error': 'place_id is required'}), 400
        
        # Check if place exists
        place = Place.get_by_id(place_id)
        if not place:
            return jsonify({'error': 'Place not found'}), 404
        
        # Check if connection already exists
        existing_connection = AccommodationPlaceConnection.query.filter_by(
            accommodation_id=accommodation_id,
            place_id=place_id
        ).first()
        
        if existing_connection:
            return jsonify({'error': 'Connection already exists'}), 400
        
        # Create connection
        connection = AccommodationPlaceConnection()
        connection.accommodation_id = accommodation_id
        connection.place_id = place_id
        connection.distance_km = distance_km
        connection.travel_time_minutes = travel_time_minutes
        connection.transportation_method = transportation_method
        
        db.session.add(connection)
        db.session.commit()
        
        return jsonify({
            'message': 'Place connected successfully',
            'connection': connection.to_dict()
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
