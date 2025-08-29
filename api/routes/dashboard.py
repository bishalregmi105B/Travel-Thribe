from flask import Blueprint, jsonify
from database import db
from models.place import Place
from models.review import PlaceReview
from models.country import Country
from models.category import PlaceCategory
from sqlalchemy import func

dashboard_bp = Blueprint('dashboard', __name__)

@dashboard_bp.route('/stats', methods=['GET'])
def get_dashboard_stats():
    """Get dashboard statistics."""
    
    # Basic counts
    total_places = Place.query.filter_by(status='Published').count()
    total_countries = Country.query.count()
    total_categories = PlaceCategory.query.filter_by(is_active=True).count()
    total_reviews = PlaceReview.query.filter_by(status='Approved').count()
    
    # Popular places
    popular_places = Place.get_popular(limit=5)
    
    # Places by category
    places_by_category = db.session.query(
        PlaceCategory.name,
        func.count(Place.id).label('count')
    ).join(Place).filter(
        Place.status == 'Published',
        PlaceCategory.is_active == True
    ).group_by(PlaceCategory.name).all()
    
    # Places by country
    places_by_country = db.session.query(
        Country.name,
        func.count(Place.id).label('count')
    ).join(Place).filter(
        Place.status == 'Published'
    ).group_by(Country.name).order_by(func.count(Place.id).desc()).limit(10).all()
    
    return jsonify({
        'totals': {
            'places': total_places,
            'countries': total_countries,
            'categories': total_categories,
            'reviews': total_reviews
        },
        'popular_places': [place.to_dict(include_relations=True) for place in popular_places],
        'places_by_category': [{'category': cat, 'count': count} for cat, count in places_by_category],
        'places_by_country': [{'country': country, 'count': count} for country, count in places_by_country]
    })
