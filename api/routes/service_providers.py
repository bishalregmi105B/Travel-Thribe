from flask import Blueprint, request, jsonify
from models import ServiceProvider
from database import db
from werkzeug.security import generate_password_hash
import jwt
from datetime import datetime, timedelta
from functools import wraps
import os

service_providers_bp = Blueprint('service_providers', __name__)

# JWT secret key (should be in environment variables in production)
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')

def token_required(f):
    """Decorator to require JWT token for protected routes."""
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({'error': 'Token is missing'}), 401
        
        try:
            # Remove 'Bearer ' prefix if present
            if token.startswith('Bearer '):
                token = token[7:]
            
            data = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
            current_provider = ServiceProvider.get_by_id(data['provider_id'])
            
            if not current_provider:
                return jsonify({'error': 'Invalid token'}), 401
                
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Token has expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'error': 'Invalid token'}), 401
        
        return f(current_provider, *args, **kwargs)
    
    return decorated

@service_providers_bp.route('/register', methods=['POST'])
def register():
    """Register a new service provider."""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['business_name', 'owner_name', 'email', 'password', 'business_type']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400
        
        # Check if email already exists
        if ServiceProvider.get_by_email(data['email']):
            return jsonify({'error': 'Email already registered'}), 400
        
        # Create new provider
        provider = ServiceProvider()
        provider.business_name = data['business_name']
        provider.owner_name = data['owner_name']
        provider.email = data['email']
        provider.set_password(data['password'])
        provider.business_type = data['business_type']
        provider.phone = data.get('phone')
        provider.description = data.get('description')
        provider.address = data.get('address')
        provider.city_id = data.get('city_id')
        provider.state_id = data.get('state_id')
        provider.country_id = data.get('country_id', 1)  # Default to Nepal
        provider.website = data.get('website')
        provider.social_media = data.get('social_media', {})
        
        provider.save()
        
        # Generate JWT token
        token = jwt.encode({
            'provider_id': provider.id,
            'email': provider.email,
            'exp': datetime.utcnow() + timedelta(days=7)
        }, JWT_SECRET, algorithm='HS256')
        
        return jsonify({
            'message': 'Registration successful',
            'provider': provider.to_dict(),
            'token': token
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@service_providers_bp.route('/login', methods=['POST'])
def login():
    """Login service provider."""
    try:
        data = request.get_json()
        
        if not data.get('email') or not data.get('password'):
            return jsonify({'error': 'Email and password are required'}), 400
        
        provider = ServiceProvider.get_by_email(data['email'])
        
        if not provider or not provider.check_password(data['password']):
            return jsonify({'error': 'Invalid email or password'}), 401
        
        if not provider.is_active:
            return jsonify({'error': 'Account is deactivated'}), 401
        
        # Generate JWT token
        token = jwt.encode({
            'provider_id': provider.id,
            'email': provider.email,
            'exp': datetime.utcnow() + timedelta(days=7)
        }, JWT_SECRET, algorithm='HS256')
        
        return jsonify({
            'message': 'Login successful',
            'provider': provider.to_dict(),
            'token': token
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@service_providers_bp.route('/profile', methods=['GET'])
@token_required
def get_profile(current_provider):
    """Get current provider's profile."""
    try:
        return jsonify(current_provider.to_dict(include_relations=True)), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@service_providers_bp.route('/profile', methods=['PUT'])
@token_required
def update_profile(current_provider):
    """Update provider profile."""
    try:
        data = request.get_json()
        
        # Update allowed fields
        allowed_fields = [
            'business_name', 'owner_name', 'phone', 'description', 'address',
            'city_id', 'state_id', 'website', 'social_media'
        ]
        
        for field in allowed_fields:
            if field in data:
                setattr(current_provider, field, data[field])
        
        current_provider.save()
        
        return jsonify({
            'message': 'Profile updated successfully',
            'provider': current_provider.to_dict()
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@service_providers_bp.route('/dashboard-stats', methods=['GET'])
@token_required
def get_dashboard_stats(current_provider):
    """Get dashboard statistics for provider."""
    try:
        stats = {
            'total_accommodations': len(current_provider.accommodations),
            'total_services': len(current_provider.services),
            'total_guides': len(current_provider.guides),
            'total_bookings': current_provider.total_bookings,
            'average_rating': float(current_provider.average_rating) if current_provider.average_rating else 0.0,
            'total_reviews': current_provider.total_reviews,
            'verification_status': current_provider.verification_status,
            'is_active': current_provider.is_active
        }
        
        # Get recent bookings count
        from models import ServiceBooking
        recent_bookings = ServiceBooking.get_by_provider(current_provider.id)
        stats['recent_bookings_count'] = len([b for b in recent_bookings if b.booking_status in ['Confirmed', 'Pending']])
        
        return jsonify(stats), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@service_providers_bp.route('/', methods=['GET'])
def get_providers():
    """Get all service providers with filters."""
    try:
        # Get query parameters
        business_type = request.args.get('business_type')
        city_id = request.args.get('city_id', type=int)
        verification_status = request.args.get('verification_status', 'Verified')
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)
        
        # Build query
        query = ServiceProvider.query.filter_by(is_active=True)
        
        if verification_status:
            query = query.filter_by(verification_status=verification_status)
        if business_type:
            query = query.filter_by(business_type=business_type)
        if city_id:
            query = query.filter_by(city_id=city_id)
        
        # Order by rating and pagination
        query = query.order_by(ServiceProvider.average_rating.desc())
        
        # Get total count
        total = query.count()
        
        # Apply pagination
        providers = query.offset((page - 1) * per_page).limit(per_page).all()
        
        return jsonify({
            'providers': [provider.to_dict(include_relations=True) for provider in providers],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@service_providers_bp.route('/<int:provider_id>', methods=['GET'])
def get_provider(provider_id):
    """Get specific provider details."""
    try:
        provider = ServiceProvider.get_by_id(provider_id)
        
        if not provider:
            return jsonify({'error': 'Provider not found'}), 404
        
        if not provider.is_active:
            return jsonify({'error': 'Provider is not active'}), 400
        
        return jsonify(provider.to_dict(include_relations=True)), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
