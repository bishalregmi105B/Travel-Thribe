from flask import Blueprint, request, jsonify
from database import db
from models.place import Place
from models.country import Country, State, City
from models.category import PlaceCategory
from models.review import PlaceReview
from models.image import PlaceImage
from models.weather import PlaceWeather
from models.event import PlaceEvent
from models.tip import PlaceTip
from models.video import PlaceVideo
from datetime import datetime

places_bp = Blueprint('places', __name__)

@places_bp.route('', methods=['GET'])
def get_places():
    """Get all places with filtering and pagination."""
    page = request.args.get('page', 1, type=int)
    per_page = min(request.args.get('per_page', 20, type=int), 100)
    
    # Filters
    category_id = request.args.get('category_id', type=int)
    country_id = request.args.get('country_id', type=int)
    state_id = request.args.get('state_id', type=int)
    city_id = request.args.get('city_id', type=int)
    featured = request.args.get('featured', type=bool)
    status = request.args.get('status', 'Published')
    difficulty = request.args.get('difficulty')
    min_rating = request.args.get('min_rating', type=float)
    
    query = Place.query.filter_by(status=status)
    
    if category_id:
        query = query.filter_by(category_id=category_id)
    if country_id:
        query = query.filter_by(country_id=country_id)
    if state_id:
        query = query.filter_by(state_id=state_id)
    if city_id:
        query = query.filter_by(city_id=city_id)
    if featured is not None:
        query = query.filter_by(featured=featured)
    if difficulty:
        query = query.filter_by(difficulty_level=difficulty)
    if min_rating:
        query = query.filter(Place.average_rating >= min_rating)
    
    # Sorting
    sort = request.args.get('sort', 'popularity')
    if sort == 'rating':
        query = query.order_by(Place.average_rating.desc())
    elif sort == 'name':
        query = query.order_by(Place.name)
    elif sort == 'newest':
        query = query.order_by(Place.created_at.desc())
    else:  # popularity (default)
        query = query.order_by(Place.popularity_score.desc())
    
    places = query.paginate(
        page=page,
        per_page=per_page,
        error_out=False
    )
    
    return jsonify({
        'places': [place.to_dict(include_relations=True) for place in places.items],
        'pagination': {
            'page': page,
            'per_page': per_page,
            'total': places.total,
            'pages': places.pages,
            'has_next': places.has_next,
            'has_prev': places.has_prev
        }
    })

@places_bp.route('/<int:place_id>', methods=['GET'])
def get_place(place_id):
    """Get a specific place with all details."""
    place = Place.get_by_id(place_id)
    if not place or place.status != 'Published':
        return jsonify({'error': 'Place not found'}), 404
    
    # Increment view count
    place.increment_view_count()
    
    # Get additional data
    place_data = place.to_dict(include_relations=True)
    place_data['amenities'] = place.get_amenities()
    place_data['images'] = [img.to_dict() for img in place.images]
    place_data['reviews'] = [review.to_dict() for review in PlaceReview.get_approved_for_place(place_id, limit=10)]
    place_data['weather'] = [weather.to_dict() for weather in PlaceWeather.get_for_place(place_id)]
    place_data['upcoming_events'] = [event.to_dict() for event in PlaceEvent.get_upcoming_for_place(place_id, limit=5)]
    place_data['tips'] = [tip.to_dict() for tip in PlaceTip.get_for_place(place_id, limit=10)]
    place_data['videos'] = [video.to_dict() for video in PlaceVideo.get_for_place(place_id, limit=10)]
    
    return jsonify(place_data)

@places_bp.route('/<slug>', methods=['GET'])
def get_place_by_slug(slug):
    """Get a place by slug."""
    place = Place.query.filter_by(slug=slug, status='Published').first()
    if not place:
        return jsonify({'error': 'Place not found'}), 404
    
    return get_place(place.id)

@places_bp.route('/<int:place_id>/videos', methods=['GET'])
def get_place_videos(place_id):
    """Get videos for a specific place."""
    place = Place.get_by_id(place_id)
    if not place or place.status != 'Published':
        return jsonify({'error': 'Place not found'}), 404
    
    featured_only = request.args.get('featured', 'false').lower() == 'true'
    limit = request.args.get('limit', 10, type=int)
    limit = min(limit, 50)  # Max 50 videos
    
    videos = PlaceVideo.get_for_place(place_id, limit=limit, featured_only=featured_only)
    
    return jsonify({
        'place_id': place_id,
        'place_name': place.name,
        'videos': [video.to_dict() for video in videos],
        'count': len(videos)
    })

@places_bp.route('/videos/<int:video_id>/view', methods=['POST'])
def increment_video_view(video_id):
    """Increment view count for a video."""
    video = PlaceVideo.query.get(video_id)
    if not video:
        return jsonify({'error': 'Video not found'}), 404
    
    video.increment_view_count()
    
    return jsonify({
        'video_id': video_id,
        'view_count': video.view_count,
        'status': 'success'
    })

@places_bp.route('/videos/featured', methods=['GET'])
def get_featured_videos():
    """Get featured videos across all places."""
    limit = request.args.get('limit', 10, type=int)
    limit = min(limit, 50)  # Max 50 videos
    
    videos = PlaceVideo.get_featured_videos(limit=limit)
    
    return jsonify({
        'videos': [video.to_dict(include_place=True) for video in videos],
        'count': len(videos)
    })

@places_bp.route('', methods=['POST'])
def create_place():
    """Create a new place."""
    data = request.get_json()
    
    required_fields = ['name', 'slug', 'country_id']
    if not data or not all(k in data for k in required_fields):
        return jsonify({'error': f'Missing required fields: {", ".join(required_fields)}'}), 400
    
    # Validate references
    if not Country.get_by_id(data['country_id']):
        return jsonify({'error': 'Invalid country_id'}), 400
    
    if data.get('state_id') and not State.get_by_id(data['state_id']):
        return jsonify({'error': 'Invalid state_id'}), 400
    
    if data.get('city_id') and not City.get_by_id(data['city_id']):
        return jsonify({'error': 'Invalid city_id'}), 400
    
    if data.get('category_id') and not PlaceCategory.get_by_id(data['category_id']):
        return jsonify({'error': 'Invalid category_id'}), 400
    
    place = Place(
        name=data['name'],
        slug=data['slug'],
        short_description=data.get('short_description'),
        full_description=data.get('full_description'),
        category_id=data.get('category_id'),
        city_id=data.get('city_id'),
        state_id=data.get('state_id'),
        country_id=data['country_id'],
        address=data.get('address'),
        latitude=data.get('latitude'),
        longitude=data.get('longitude'),
        altitude_meters=data.get('altitude_meters'),
        phone=data.get('phone'),
        email=data.get('email'),
        website=data.get('website'),
        opening_hours=data.get('opening_hours'),
        best_time_to_visit=data.get('best_time_to_visit'),
        estimated_duration=data.get('estimated_duration'),
        difficulty_level=data.get('difficulty_level', 'Easy'),
        entry_fee=data.get('entry_fee'),
        currency_code=data.get('currency_code', 'USD'),
        is_free=data.get('is_free', False),
        has_parking=data.get('has_parking', False),
        has_restrooms=data.get('has_restrooms', False),
        has_restaurant=data.get('has_restaurant', False),
        has_gift_shop=data.get('has_gift_shop', False),
        is_wheelchair_accessible=data.get('is_wheelchair_accessible', False),
        allows_pets=data.get('allows_pets', False),
        has_wifi=data.get('has_wifi', False),
        has_guided_tours=data.get('has_guided_tours', False),
        status=data.get('status', 'Draft'),
        featured=data.get('featured', False),
        created_by=data.get('created_by')
    )
    
    try:
        place.save()
        return jsonify(place.to_dict(include_relations=True)), 201
    except Exception as e:
        return jsonify({'error': 'Failed to create place', 'message': str(e)}), 400

@places_bp.route('/<int:place_id>', methods=['PUT'])
def update_place(place_id):
    """Update a place."""
    place = Place.get_by_id(place_id)
    if not place:
        return jsonify({'error': 'Place not found'}), 404
    
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    try:
        place.update(**data)
        return jsonify(place.to_dict(include_relations=True))
    except Exception as e:
        return jsonify({'error': 'Failed to update place', 'message': str(e)}), 400

@places_bp.route('/<int:place_id>', methods=['DELETE'])
def delete_place(place_id):
    """Delete a place."""
    place = Place.get_by_id(place_id)
    if not place:
        return jsonify({'error': 'Place not found'}), 404
    
    try:
        place.delete()
        return jsonify({'message': 'Place deleted successfully'})
    except Exception as e:
        return jsonify({'error': 'Failed to delete place', 'message': str(e)}), 400

@places_bp.route('/featured', methods=['GET'])
def get_featured_places():
    """Get featured places."""
    limit = request.args.get('limit', 10, type=int)
    places = Place.get_featured(limit=limit)
    return jsonify([place.to_dict(include_relations=True) for place in places])

@places_bp.route('/popular', methods=['GET'])
def get_popular_places():
    """Get popular places."""
    limit = request.args.get('limit', 10, type=int)
    places = Place.get_popular(limit=limit)
    return jsonify([place.to_dict(include_relations=True) for place in places])

@places_bp.route('/search', methods=['GET'])
def search_places():
    """Search places."""
    query = request.args.get('q', '').strip()
    category_id = request.args.get('category_id', type=int)
    country_id = request.args.get('country_id', type=int)
    page = request.args.get('page', 1, type=int)
    per_page = min(request.args.get('per_page', 20, type=int), 100)
    
    if not query:
        return jsonify({'error': 'Query parameter required'}), 400
    
    search_query = Place.search(query, category_id=category_id, country_id=country_id)
    places = search_query.paginate(
        page=page,
        per_page=per_page,
        error_out=False
    )
    
    return jsonify({
        'places': [place.to_dict(include_relations=True) for place in places.items],
        'query': query,
        'pagination': {
            'page': page,
            'per_page': per_page,
            'total': places.total,
            'pages': places.pages,
            'has_next': places.has_next,
            'has_prev': places.has_prev
        }
    })

@places_bp.route('/nearby', methods=['GET'])
def get_nearby_places():
    """Get places near a location."""
    lat = request.args.get('lat', type=float)
    lng = request.args.get('lng', type=float)
    radius = request.args.get('radius', 50, type=float)  # km
    limit = request.args.get('limit', 20, type=int)
    
    if lat is None or lng is None:
        return jsonify({'error': 'Latitude and longitude required'}), 400
    
    # Simple distance calculation (for more accuracy, use PostGIS or similar)
    places = Place.query.filter(
        Place.status == 'Published',
        Place.latitude.isnot(None),
        Place.longitude.isnot(None)
    ).limit(limit * 2).all()  # Get more to filter by distance
    
    # Filter by distance (rough calculation)
    nearby_places = []
    for place in places:
        # Simple distance calculation (not accurate for large distances)
        lat_diff = float(place.latitude) - lat
        lng_diff = float(place.longitude) - lng
        distance = (lat_diff ** 2 + lng_diff ** 2) ** 0.5 * 111  # Rough km conversion
        
        if distance <= radius:
            place_data = place.to_dict(include_relations=True)
            place_data['distance_km'] = round(distance, 2)
            nearby_places.append(place_data)
    
    # Sort by distance and limit
    nearby_places.sort(key=lambda x: x['distance_km'])
    nearby_places = nearby_places[:limit]
    
    return jsonify(nearby_places)
