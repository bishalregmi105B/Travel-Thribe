from flask import Blueprint, request, jsonify
from database import db
from models.review import PlaceReview
from models.place import Place
from datetime import date

reviews_bp = Blueprint('reviews', __name__)

@reviews_bp.route('', methods=['GET'])
def get_reviews():
    """Get reviews with filtering."""
    page = request.args.get('page', 1, type=int)
    per_page = min(request.args.get('per_page', 20, type=int), 100)
    place_id = request.args.get('place_id', type=int)
    status = request.args.get('status', 'Approved')
    rating = request.args.get('rating', type=int)
    
    query = PlaceReview.query
    
    if place_id:
        query = query.filter_by(place_id=place_id)
    if status:
        query = query.filter_by(status=status)
    if rating:
        query = query.filter_by(rating=rating)
    
    reviews = query.order_by(PlaceReview.created_at.desc()).paginate(
        page=page,
        per_page=per_page,
        error_out=False
    )
    
    return jsonify({
        'reviews': [review.to_dict() for review in reviews.items],
        'pagination': {
            'page': page,
            'per_page': per_page,
            'total': reviews.total,
            'pages': reviews.pages,
            'has_next': reviews.has_next,
            'has_prev': reviews.has_prev
        }
    })

@reviews_bp.route('', methods=['POST'])
def create_review():
    """Create a new review."""
    data = request.get_json()
    
    required_fields = ['place_id', 'rating']
    if not data or not all(k in data for k in required_fields):
        return jsonify({'error': f'Missing required fields: {", ".join(required_fields)}'}), 400
    
    if not (1 <= data['rating'] <= 5):
        return jsonify({'error': 'Rating must be between 1 and 5'}), 400
    
    if not Place.get_by_id(data['place_id']):
        return jsonify({'error': 'Invalid place_id'}), 400
    
    review = PlaceReview(
        place_id=data['place_id'],
        user_name=data.get('user_name'),
        user_email=data.get('user_email'),
        rating=data['rating'],
        title=data.get('title'),
        review_text=data.get('review_text'),
        visit_date=data.get('visit_date'),
        ip_address=request.remote_addr,
        user_agent=request.headers.get('User-Agent')
    )
    
    try:
        review.save()
        return jsonify(review.to_dict()), 201
    except Exception as e:
        return jsonify({'error': 'Failed to create review', 'message': str(e)}), 400

@reviews_bp.route('/<int:review_id>', methods=['GET'])
def get_review(review_id):
    """Get a specific review."""
    review = PlaceReview.get_by_id(review_id)
    if not review:
        return jsonify({'error': 'Review not found'}), 404
    
    return jsonify(review.to_dict())

@reviews_bp.route('/<int:review_id>/approve', methods=['POST'])
def approve_review(review_id):
    """Approve a review."""
    review = PlaceReview.get_by_id(review_id)
    if not review:
        return jsonify({'error': 'Review not found'}), 404
    
    try:
        review.update(status='Approved')
        return jsonify(review.to_dict())
    except Exception as e:
        return jsonify({'error': 'Failed to approve review', 'message': str(e)}), 400

@reviews_bp.route('/places/<int:place_id>/stats', methods=['GET'])
def get_place_review_stats(place_id):
    """Get review statistics for a place."""
    if not Place.get_by_id(place_id):
        return jsonify({'error': 'Place not found'}), 404
    
    avg_rating = PlaceReview.get_average_rating_for_place(place_id)
    distribution = PlaceReview.get_rating_distribution(place_id)
    total_reviews = sum(distribution.values())
    
    return jsonify({
        'place_id': place_id,
        'average_rating': round(avg_rating, 2),
        'total_reviews': total_reviews,
        'rating_distribution': distribution
    })
