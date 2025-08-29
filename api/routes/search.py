from flask import Blueprint, request, jsonify
from models.place import Place
from models.country import Country
from models.category import PlaceCategory

search_bp = Blueprint('search', __name__)

@search_bp.route('', methods=['GET'])
def global_search():
    """Global search across places, countries, and categories."""
    query = request.args.get('q', '').strip()
    if not query:
        return jsonify({'error': 'Query parameter required'}), 400
    
    # Search places
    places = Place.search(query).limit(10).all()
    
    # Search countries
    countries = Country.query.filter(Country.name.contains(query)).limit(5).all()
    
    # Search categories
    categories = PlaceCategory.query.filter(PlaceCategory.name.contains(query)).limit(5).all()
    
    return jsonify({
        'query': query,
        'results': {
            'places': [place.to_dict(include_relations=True) for place in places],
            'countries': [country.to_dict() for country in countries],
            'categories': [category.to_dict() for category in categories]
        },
        'total_results': len(places) + len(countries) + len(categories)
    })
