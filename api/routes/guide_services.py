from flask import Blueprint, request, jsonify
from models import GuideService, GuidePlaceExpertise, ServiceProvider, Place
from database import db
from routes.service_providers import token_required

guide_services_bp = Blueprint('guide_services', __name__)

@guide_services_bp.route('/', methods=['GET'])
def get_guide_services():
    """Get all guide services with filters."""
    try:
        # Get query parameters
        guide_type = request.args.get('guide_type')
        base_location = request.args.get('base_location')
        place_id = request.args.get('place_id', type=int)
        min_rating = request.args.get('min_rating', type=float)
        max_daily_rate = request.args.get('max_daily_rate', type=float)
        min_experience = request.args.get('min_experience', type=int)
        languages = request.args.getlist('languages')
        availability_status = request.args.get('availability_status')
        first_aid_certified = request.args.get('first_aid_certified', type=bool)
        insurance_coverage = request.args.get('insurance_coverage', type=bool)
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)
        sort_by = request.args.get('sort_by', 'rating')  # rating, experience, price
        
        # Build base query for verified guides
        query = GuideService.query.filter_by(verification_status='Verified', is_active=True)
        
        # Apply filters
        if guide_type:
            query = query.filter_by(guide_type=guide_type)
        if base_location:
            query = query.filter_by(base_location=base_location)
        if min_rating:
            query = query.filter(GuideService.average_rating >= min_rating)
        if max_daily_rate:
            query = query.filter(GuideService.daily_rate <= max_daily_rate)
        if min_experience:
            query = query.filter(GuideService.experience_years >= min_experience)
        if availability_status:
            query = query.filter_by(availability_status=availability_status)
        if first_aid_certified is not None:
            query = query.filter_by(first_aid_certified=first_aid_certified)
        if insurance_coverage is not None:
            query = query.filter_by(insurance_coverage=insurance_coverage)
        
        # Filter by language (requires JSON querying - implement based on your DB)
        if languages:
            # This would need proper JSON array querying
            pass
        
        # Filter by place expertise
        if place_id:
            query = query.join(GuidePlaceExpertise).filter(
                GuidePlaceExpertise.place_id == place_id
            )
        
        # Apply sorting
        if sort_by == 'experience':
            query = query.order_by(GuideService.experience_years.desc())
        elif sort_by == 'price':
            query = query.order_by(GuideService.daily_rate.asc())
        elif sort_by == 'trips':
            query = query.order_by(GuideService.total_trips.desc())
        elif sort_by == 'expertise' and place_id:
            query = query.order_by(GuidePlaceExpertise.expertise_level.desc())
        else:  # Default to rating
            query = query.order_by(GuideService.average_rating.desc())
        
        # Get total count
        total = query.count()
        
        # Apply pagination
        guides = query.offset((page - 1) * per_page).limit(per_page).all()
        
        return jsonify({
            'guides': [guide.to_dict(include_relations=True) for guide in guides],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            },
            'filters_applied': {
                'guide_type': guide_type,
                'base_location': base_location,
                'place_id': place_id,
                'min_rating': min_rating,
                'max_daily_rate': max_daily_rate,
                'min_experience': min_experience,
                'availability_status': availability_status,
                'first_aid_certified': first_aid_certified,
                'insurance_coverage': insurance_coverage,
                'sort_by': sort_by
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@guide_services_bp.route('/<int:guide_id>', methods=['GET'])
def get_guide_service(guide_id):
    """Get specific guide service details."""
    try:
        guide = GuideService.get_by_id(guide_id)
        
        if not guide:
            return jsonify({'error': 'Guide not found'}), 404
        
        if not guide.is_active:
            return jsonify({'error': 'Guide is not available'}), 400
        
        return jsonify(guide.to_dict(include_relations=True)), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@guide_services_bp.route('/slug/<string:slug>', methods=['GET'])
def get_guide_by_slug(slug):
    """Get guide by slug."""
    try:
        guide = GuideService.get_by_slug(slug)
        
        if not guide:
            return jsonify({'error': 'Guide not found'}), 404
        
        if not guide.is_active:
            return jsonify({'error': 'Guide is not available'}), 400
        
        return jsonify(guide.to_dict(include_relations=True)), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@guide_services_bp.route('/for-place/<int:place_id>', methods=['GET'])
def get_guides_for_place(place_id):
    """Get guides with expertise in a specific place."""
    try:
        guide_type = request.args.get('guide_type')
        limit = request.args.get('limit', 10, type=int)
        
        # Verify place exists
        place = Place.get_by_id(place_id)
        if not place:
            return jsonify({'error': 'Place not found'}), 404
        
        guides = GuideService.get_for_place(place_id, guide_type)[:limit]
        
        return jsonify({
            'guides': [guide.to_dict(include_relations=True) for guide in guides],
            'place': {
                'id': place.id,
                'name': place.name,
                'slug': place.slug
            },
            'guide_type': guide_type
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@guide_services_bp.route('/available', methods=['GET'])
def get_available_guides():
    """Get currently available guides."""
    try:
        guide_type = request.args.get('guide_type')
        limit = request.args.get('limit', 20, type=int)
        
        guides = GuideService.get_available(guide_type)[:limit]
        
        return jsonify({
            'guides': [guide.to_dict(include_relations=True) for guide in guides],
            'guide_type': guide_type,
            'total_available': len(guides)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@guide_services_bp.route('/types', methods=['GET'])
def get_guide_types():
    """Get available guide types and locations."""
    try:
        # Get distinct guide types and base locations from database
        guide_types = db.session.query(GuideService.guide_type).distinct().filter_by(
            verification_status='Verified', is_active=True
        ).all()
        
        base_locations = db.session.query(GuideService.base_location).distinct().filter_by(
            verification_status='Verified', is_active=True
        ).filter(GuideService.base_location.isnot(None)).all()
        
        return jsonify({
            'guide_types': [gt[0] for gt in guide_types],
            'base_locations': [bl[0] for bl in base_locations if bl[0]]
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@guide_services_bp.route('/', methods=['POST'])
@token_required
def create_guide_service(current_provider):
    """Create a new guide service."""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['guide_name', 'guide_type', 'gender', 'bio']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400
        
        # Create guide
        guide = GuideService()
        guide.provider_id = current_provider.id
        guide.guide_name = data['guide_name']
        guide.slug = data.get('slug', data['guide_name'].lower().replace(' ', '-'))
        guide.guide_type = data['guide_type']
        guide.age = data.get('age')
        guide.gender = data['gender']
        guide.photo_url = data.get('photo_url')
        guide.bio = data['bio']
        guide.experience_years = data.get('experience_years', 0)
        guide.languages = data.get('languages', [])
        guide.specializations = data.get('specializations', [])
        guide.expertise_areas = data.get('expertise_areas', [])
        guide.certifications = data.get('certifications', [])
        guide.license_number = data.get('license_number')
        guide.first_aid_certified = data.get('first_aid_certified', False)
        guide.daily_rate = data.get('daily_rate')
        guide.hourly_rate = data.get('hourly_rate')
        guide.currency_code = data.get('currency_code', 'NPR')
        guide.pricing_notes = data.get('pricing_notes')
        guide.available_days = data.get('available_days', [])
        guide.seasonal_availability = data.get('seasonal_availability', [])
        guide.advance_booking_required = data.get('advance_booking_required', 24)
        guide.max_group_size = data.get('max_group_size', 10)
        guide.equipment_provided = data.get('equipment_provided', [])
        guide.transportation_provided = data.get('transportation_provided', False)
        guide.accommodation_arranged = data.get('accommodation_arranged', False)
        guide.meal_arrangement = data.get('meal_arrangement', False)
        guide.base_location = data.get('base_location')
        guide.service_areas = data.get('service_areas', [])
        guide.emergency_training = data.get('emergency_training', False)
        guide.rescue_experience = data.get('rescue_experience', False)
        guide.insurance_coverage = data.get('insurance_coverage', False)
        guide.phone = data.get('phone')
        guide.email = data.get('email')
        guide.whatsapp = data.get('whatsapp')
        guide.social_media = data.get('social_media', {})
        
        guide.save()
        
        return jsonify({
            'message': 'Guide service created successfully',
            'guide': guide.to_dict()
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@guide_services_bp.route('/<int:guide_id>', methods=['PUT'])
@token_required
def update_guide_service(current_provider, guide_id):
    """Update guide service."""
    try:
        guide = GuideService.get_by_id(guide_id)
        
        if not guide:
            return jsonify({'error': 'Guide not found'}), 404
        
        if guide.provider_id != current_provider.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        data = request.get_json()
        
        # Update allowed fields
        allowed_fields = [
            'guide_name', 'slug', 'guide_type', 'age', 'gender', 'photo_url', 'bio',
            'experience_years', 'languages', 'specializations', 'expertise_areas',
            'certifications', 'license_number', 'first_aid_certified', 'daily_rate',
            'hourly_rate', 'currency_code', 'pricing_notes', 'available_days',
            'seasonal_availability', 'advance_booking_required', 'max_group_size',
            'equipment_provided', 'transportation_provided', 'accommodation_arranged',
            'meal_arrangement', 'base_location', 'service_areas', 'emergency_training',
            'rescue_experience', 'insurance_coverage', 'phone', 'email', 'whatsapp',
            'social_media', 'availability_status'
        ]
        
        for field in allowed_fields:
            if field in data:
                setattr(guide, field, data[field])
        
        guide.save()
        
        return jsonify({
            'message': 'Guide service updated successfully',
            'guide': guide.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@guide_services_bp.route('/<int:guide_id>', methods=['DELETE'])
@token_required
def delete_guide_service(current_provider, guide_id):
    """Delete guide service."""
    try:
        guide = GuideService.get_by_id(guide_id)
        
        if not guide:
            return jsonify({'error': 'Guide not found'}), 404
        
        if guide.provider_id != current_provider.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        guide.delete()
        
        return jsonify({'message': 'Guide service deleted successfully'}), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@guide_services_bp.route('/my-guides', methods=['GET'])
@token_required
def get_my_guides(current_provider):
    """Get guides owned by current provider."""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)
        
        total = len(current_provider.guides)
        guides = current_provider.guides[(page-1)*per_page:page*per_page]
        
        return jsonify({
            'guides': [guide.to_dict(include_relations=True) for guide in guides],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@guide_services_bp.route('/<int:guide_id>/add-expertise', methods=['POST'])
@token_required
def add_place_expertise(current_provider, guide_id):
    """Add place expertise for a guide."""
    try:
        guide = GuideService.get_by_id(guide_id)
        
        if not guide:
            return jsonify({'error': 'Guide not found'}), 404
        
        if guide.provider_id != current_provider.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        data = request.get_json()
        place_id = data.get('place_id')
        expertise_level = data.get('expertise_level', 'Intermediate')
        times_guided = data.get('times_guided', 0)
        notes = data.get('notes')
        
        if not place_id:
            return jsonify({'error': 'place_id is required'}), 400
        
        # Check if place exists
        place = Place.get_by_id(place_id)
        if not place:
            return jsonify({'error': 'Place not found'}), 404
        
        # Check if expertise already exists
        existing_expertise = GuidePlaceExpertise.query.filter_by(
            guide_id=guide_id,
            place_id=place_id
        ).first()
        
        if existing_expertise:
            return jsonify({'error': 'Expertise for this place already exists'}), 400
        
        # Create expertise
        expertise = GuidePlaceExpertise()
        expertise.guide_id = guide_id
        expertise.place_id = place_id
        expertise.expertise_level = expertise_level
        expertise.times_guided = times_guided
        expertise.notes = notes
        
        db.session.add(expertise)
        db.session.commit()
        
        return jsonify({
            'message': 'Place expertise added successfully',
            'expertise': expertise.to_dict()
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@guide_services_bp.route('/<int:guide_id>/update-availability', methods=['PUT'])
@token_required
def update_availability(current_provider, guide_id):
    """Update guide availability status."""
    try:
        guide = GuideService.get_by_id(guide_id)
        
        if not guide:
            return jsonify({'error': 'Guide not found'}), 404
        
        if guide.provider_id != current_provider.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        data = request.get_json()
        availability_status = data.get('availability_status')
        
        if availability_status not in ['Available', 'Busy', 'On Trip', 'Unavailable']:
            return jsonify({'error': 'Invalid availability status'}), 400
        
        guide.availability_status = availability_status
        guide.save()
        
        return jsonify({
            'message': 'Availability updated successfully',
            'guide': guide.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
