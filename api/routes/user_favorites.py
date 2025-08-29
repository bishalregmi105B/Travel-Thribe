from flask import Blueprint, request, jsonify
from database import db
from models.user import User
from models.place import Place
from routes.auth import token_required
from datetime import datetime

user_favorites_bp = Blueprint('user_favorites', __name__)

@user_favorites_bp.route('/', methods=['POST'])
@token_required
def add_to_favorites(current_user):
    """Add a place to user's favorites."""
    try:
        data = request.get_json()
        place_id = data.get('place_id')
        
        if not place_id:
            return jsonify({'error': 'place_id is required'}), 400
        
        # Check if place exists
        place = Place.query.get(place_id)
        if not place:
            return jsonify({'error': 'Place not found'}), 404
        
        # Check if already in favorites
        from sqlalchemy import text
        check_query = text("""
            SELECT id FROM user_favorites 
            WHERE user_id = :user_id AND place_id = :place_id
        """)
        existing = db.session.execute(check_query, {
            'user_id': current_user.id,
            'place_id': place_id
        }).fetchone()
        
        if existing:
            return jsonify({'message': 'Place already in favorites'}), 200
        
        # Add to favorites
        insert_query = text("""
            INSERT INTO user_favorites (user_id, place_id, created_at)
            VALUES (:user_id, :place_id, :created_at)
        """)
        
        db.session.execute(insert_query, {
            'user_id': current_user.id,
            'place_id': place_id,
            'created_at': datetime.utcnow()
        })
        db.session.commit()
        
        return jsonify({
            'message': 'Place added to favorites successfully'
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to add to favorites', 'message': str(e)}), 500

@user_favorites_bp.route('/<int:place_id>', methods=['DELETE'])
@token_required
def remove_from_favorites(current_user, place_id):
    """Remove a place from user's favorites."""
    try:
        from sqlalchemy import text
        
        # Check if in favorites
        check_query = text("""
            SELECT id FROM user_favorites 
            WHERE user_id = :user_id AND place_id = :place_id
        """)
        existing = db.session.execute(check_query, {
            'user_id': current_user.id,
            'place_id': place_id
        }).fetchone()
        
        if not existing:
            return jsonify({'error': 'Place not in favorites'}), 404
        
        # Remove from favorites
        delete_query = text("""
            DELETE FROM user_favorites 
            WHERE user_id = :user_id AND place_id = :place_id
        """)
        
        db.session.execute(delete_query, {
            'user_id': current_user.id,
            'place_id': place_id
        })
        db.session.commit()
        
        return jsonify({
            'message': 'Place removed from favorites successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to remove from favorites', 'message': str(e)}), 500

@user_favorites_bp.route('/', methods=['GET'])
@token_required
def get_user_favorites(current_user):
    """Get user's favorite places."""
    try:
        from sqlalchemy import text
        
        query = text("""
            SELECT 
                p.*,
                uf.created_at as favorited_at,
                c.name as category_name,
                country.name as country_name,
                state.name as state_name,
                city.name as city_name
            FROM user_favorites uf
            JOIN places p ON uf.place_id = p.id
            LEFT JOIN place_categories c ON p.category_id = c.id
            LEFT JOIN countries country ON p.country_id = country.id
            LEFT JOIN states state ON p.state_id = state.id
            LEFT JOIN cities city ON p.city_id = city.id
            WHERE uf.user_id = :user_id
            ORDER BY uf.created_at DESC
        """)
        
        result = db.session.execute(query, {'user_id': current_user.id})
        favorites = []
        
        for row in result:
            place_data = dict(row._mapping)
            
            # Get place images
            images_query = text("""
                SELECT * FROM place_images 
                WHERE place_id = :place_id 
                ORDER BY is_primary DESC, sort_order ASC
            """)
            images_result = db.session.execute(images_query, {'place_id': place_data['id']})
            place_data['images'] = [dict(img._mapping) for img in images_result]
            
            favorites.append(place_data)
        
        return jsonify({
            'favorites': favorites
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to fetch favorites', 'message': str(e)}), 500

@user_favorites_bp.route('/check/<int:place_id>', methods=['GET'])
@token_required
def check_place_favorite(current_user, place_id):
    """Check if a place is in user's favorites."""
    try:
        from sqlalchemy import text
        
        query = text("""
            SELECT id FROM user_favorites 
            WHERE user_id = :user_id AND place_id = :place_id
        """)
        
        result = db.session.execute(query, {
            'user_id': current_user.id,
            'place_id': place_id
        }).fetchone()
        
        return jsonify({
            'is_favorite': result is not None
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to check favorite status', 'message': str(e)}), 500

@user_favorites_bp.route('/toggle/<int:place_id>', methods=['POST'])
@token_required
def toggle_favorite(current_user, place_id):
    """Toggle a place's favorite status."""
    try:
        # Check if place exists
        place = Place.query.get(place_id)
        if not place:
            return jsonify({'error': 'Place not found'}), 404
        
        from sqlalchemy import text
        
        # Check current status
        check_query = text("""
            SELECT id FROM user_favorites 
            WHERE user_id = :user_id AND place_id = :place_id
        """)
        existing = db.session.execute(check_query, {
            'user_id': current_user.id,
            'place_id': place_id
        }).fetchone()
        
        if existing:
            # Remove from favorites
            delete_query = text("""
                DELETE FROM user_favorites 
                WHERE user_id = :user_id AND place_id = :place_id
            """)
            db.session.execute(delete_query, {
                'user_id': current_user.id,
                'place_id': place_id
            })
            db.session.commit()
            
            return jsonify({
                'message': 'Place removed from favorites',
                'is_favorite': False
            }), 200
        else:
            # Add to favorites
            insert_query = text("""
                INSERT INTO user_favorites (user_id, place_id, created_at)
                VALUES (:user_id, :place_id, :created_at)
            """)
            db.session.execute(insert_query, {
                'user_id': current_user.id,
                'place_id': place_id,
                'created_at': datetime.utcnow()
            })
            db.session.commit()
            
            return jsonify({
                'message': 'Place added to favorites',
                'is_favorite': True
            }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to toggle favorite', 'message': str(e)}), 500
