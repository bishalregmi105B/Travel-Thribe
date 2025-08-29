from flask import Blueprint, request, jsonify
from database import db
from models.country import Country, State, City

countries_bp = Blueprint('countries', __name__)

# Countries endpoints
@countries_bp.route('', methods=['GET'])
def get_countries():
    """Get all countries with optional filtering."""
    page = request.args.get('page', 1, type=int)
    per_page = min(request.args.get('per_page', 20, type=int), 100)
    continent = request.args.get('continent')
    
    query = Country.query
    
    if continent:
        query = query.filter_by(continent=continent)
    
    countries = query.paginate(
        page=page,
        per_page=per_page,
        error_out=False
    )
    
    return jsonify({
        'countries': [country.to_dict(include_relations=True) for country in countries.items],
        'pagination': {
            'page': page,
            'per_page': per_page,
            'total': countries.total,
            'pages': countries.pages,
            'has_next': countries.has_next,
            'has_prev': countries.has_prev
        }
    })

@countries_bp.route('/<int:country_id>', methods=['GET'])
def get_country(country_id):
    """Get a specific country."""
    country = Country.get_by_id(country_id)
    if not country:
        return jsonify({'error': 'Country not found'}), 404
    
    return jsonify(country.to_dict(include_relations=True))

@countries_bp.route('', methods=['POST'])
def create_country():
    """Create a new country."""
    data = request.get_json()
    
    if not data or not all(k in data for k in ['name', 'iso_code', 'iso3_code', 'continent']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    country = Country(
        name=data['name'],
        iso_code=data['iso_code'].upper(),
        iso3_code=data['iso3_code'].upper(),
        continent=data['continent'],
        currency_code=data.get('currency_code'),
        phone_code=data.get('phone_code'),
        timezone_offset=data.get('timezone_offset')
    )
    
    try:
        country.save()
        return jsonify(country.to_dict()), 201
    except Exception as e:
        return jsonify({'error': 'Failed to create country', 'message': str(e)}), 400

# States endpoints
@countries_bp.route('/<int:country_id>/states', methods=['GET'])
def get_states(country_id):
    """Get states for a country."""
    country = Country.get_by_id(country_id)
    if not country:
        return jsonify({'error': 'Country not found'}), 404
    
    page = request.args.get('page', 1, type=int)
    per_page = min(request.args.get('per_page', 20, type=int), 100)
    
    states = State.query.filter_by(country_id=country_id).paginate(
        page=page,
        per_page=per_page,
        error_out=False
    )
    
    return jsonify({
        'states': [state.to_dict(include_relations=True) for state in states.items],
        'country': country.to_dict(),
        'pagination': {
            'page': page,
            'per_page': per_page,
            'total': states.total,
            'pages': states.pages,
            'has_next': states.has_next,
            'has_prev': states.has_prev
        }
    })

@countries_bp.route('/<int:country_id>/states', methods=['POST'])
def create_state(country_id):
    """Create a new state."""
    country = Country.get_by_id(country_id)
    if not country:
        return jsonify({'error': 'Country not found'}), 404
    
    data = request.get_json()
    
    if not data or 'name' not in data:
        return jsonify({'error': 'Missing required field: name'}), 400
    
    state = State(
        country_id=country_id,
        name=data['name'],
        code=data.get('code')
    )
    
    try:
        state.save()
        return jsonify(state.to_dict(include_relations=True)), 201
    except Exception as e:
        return jsonify({'error': 'Failed to create state', 'message': str(e)}), 400

# Cities endpoints
@countries_bp.route('/<int:country_id>/cities', methods=['GET'])
def get_cities_by_country(country_id):
    """Get cities for a country."""
    country = Country.get_by_id(country_id)
    if not country:
        return jsonify({'error': 'Country not found'}), 404
    
    page = request.args.get('page', 1, type=int)
    per_page = min(request.args.get('per_page', 20, type=int), 100)
    state_id = request.args.get('state_id', type=int)
    
    query = City.query.filter_by(country_id=country_id)
    
    if state_id:
        query = query.filter_by(state_id=state_id)
    
    cities = query.paginate(
        page=page,
        per_page=per_page,
        error_out=False
    )
    
    return jsonify({
        'cities': [city.to_dict(include_relations=True) for city in cities.items],
        'country': country.to_dict(),
        'pagination': {
            'page': page,
            'per_page': per_page,
            'total': cities.total,
            'pages': cities.pages,
            'has_next': cities.has_next,
            'has_prev': cities.has_prev
        }
    })

@countries_bp.route('/<int:country_id>/cities', methods=['POST'])
def create_city(country_id):
    """Create a new city."""
    country = Country.get_by_id(country_id)
    if not country:
        return jsonify({'error': 'Country not found'}), 404
    
    data = request.get_json()
    
    if not data or 'name' not in data:
        return jsonify({'error': 'Missing required field: name'}), 400
    
    city = City(
        country_id=country_id,
        state_id=data.get('state_id'),
        name=data['name'],
        latitude=data.get('latitude'),
        longitude=data.get('longitude'),
        population=data.get('population'),
        elevation_meters=data.get('elevation_meters'),
        timezone=data.get('timezone')
    )
    
    try:
        city.save()
        return jsonify(city.to_dict(include_relations=True)), 201
    except Exception as e:
        return jsonify({'error': 'Failed to create city', 'message': str(e)}), 400

# Utility endpoints
@countries_bp.route('/continents', methods=['GET'])
def get_continents():
    """Get all continents."""
    continents = db.session.query(Country.continent).distinct().all()
    return jsonify([continent[0] for continent in continents])

@countries_bp.route('/search', methods=['GET'])
def search_countries():
    """Search countries by name."""
    query = request.args.get('q', '').strip()
    if not query:
        return jsonify({'error': 'Query parameter required'}), 400
    
    countries = Country.query.filter(
        Country.name.contains(query)
    ).limit(10).all()
    
    return jsonify([country.to_dict() for country in countries])
