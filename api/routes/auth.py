from flask import Blueprint, request, jsonify
from models.user import User
from database import db
from werkzeug.security import generate_password_hash
import jwt
from datetime import datetime, timedelta
from functools import wraps
import os
import re

auth_bp = Blueprint('auth', __name__)

# JWT secret key (should be in environment variables in production)
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')

def token_required(f):
    """Decorator to require JWT token for protected routes."""
    @wraps(f)
    def decorated(*args, **kwargs):
        print(f"=== TOKEN VALIDATION DEBUG for {f.__name__} ===")
        
        # Get the full authorization header
        auth_header = request.headers.get('Authorization')
        print(f"Auth header: {auth_header}")
        
        if not auth_header:
            print("❌ No Authorization header found")
            return jsonify({'error': 'Token is missing'}), 401
        
        try:
            # Remove 'Bearer ' prefix if present
            if auth_header.startswith('Bearer '):
                token = auth_header[7:]
                print(f"Token extracted (first 30 chars): {token[:30]}...")
                print(f"Token length: {len(token)}")
            else:
                token = auth_header
                print(f"No Bearer prefix found, using full header as token: {token[:30]}...")
            
            # Decode JWT
            print("Attempting to decode JWT...")
            data = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
            print(f"JWT decoded successfully. User ID: {data.get('user_id')}")
            
            # Get user from database
            user_id = data['user_id']
            current_user = User.get_by_id(user_id)
            print(f"User lookup result: {current_user is not None}")
            
            if not current_user:
                print(f"❌ User with ID {user_id} not found in database")
                return jsonify({'error': 'Invalid token'}), 401
                
            if not current_user.is_active:
                print(f"❌ User {user_id} account is deactivated")
                return jsonify({'error': 'Account is deactivated'}), 401
            
            print(f"✅ Authentication successful for user: {current_user.email}")
            
        except jwt.ExpiredSignatureError as e:
            print(f"❌ JWT expired: {e}")
            return jsonify({'error': 'Token has expired'}), 401
        except jwt.InvalidTokenError as e:
            print(f"❌ JWT invalid: {e}")
            return jsonify({'error': 'Invalid token'}), 401
        except Exception as e:
            print(f"❌ Unexpected error in token validation: {e}")
            return jsonify({'error': 'Token validation failed'}), 401
        
        print("=== TOKEN VALIDATION COMPLETE ===")
        return f(current_user, *args, **kwargs)
    
    return decorated

def validate_email(email):
    """Validate email format."""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def validate_password(password):
    """Validate password strength."""
    if len(password) < 8:
        return False, "Password must be at least 8 characters long"
    
    if not re.search(r'[A-Za-z]', password):
        return False, "Password must contain at least one letter"
    
    if not re.search(r'\d', password):
        return False, "Password must contain at least one number"
    
    return True, "Password is valid"

@auth_bp.route('/register', methods=['POST'])
def register():
    """Register a new user."""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['first_name', 'last_name', 'email', 'password']
        for field in required_fields:
            if not data.get(field) or data.get(field).strip() == '':
                return jsonify({'error': f'{field.replace("_", " ").title()} is required'}), 400
        
        # Validate email format
        if not validate_email(data['email']):
            return jsonify({'error': 'Please provide a valid email address'}), 400
        
        # Check if email already exists
        if User.get_by_email(data['email']):
            return jsonify({'error': 'Email address is already registered'}), 400
        
        # Validate password
        is_valid, message = validate_password(data['password'])
        if not is_valid:
            return jsonify({'error': message}), 400
        
        # Validate confirm password if provided
        if 'confirm_password' in data and data['password'] != data['confirm_password']:
            return jsonify({'error': 'Passwords do not match'}), 400
        
        # Create new user
        user = User()
        user.first_name = data['first_name'].strip()
        user.last_name = data['last_name'].strip()
        user.email = data['email'].lower().strip()
        user.set_password(data['password'])
        user.phone = data.get('phone', '').strip() if data.get('phone') else None
        user.country = data.get('country', '').strip() if data.get('country') else None
        user.newsletter_subscribed = data.get('subscribe_newsletter', True)
        
        # Set activity preferences if provided
        if data.get('activity_preferences'):
            user.set_activity_preferences(data['activity_preferences'])
        
        user.save()
        
        # Generate JWT token
        token = jwt.encode({
            'user_id': user.id,
            'email': user.email,
            'exp': datetime.utcnow() + timedelta(days=30)  # 30 days for users
        }, JWT_SECRET, algorithm='HS256')
        
        # Update last login
        user.update_last_login()
        
        return jsonify({
            'message': 'Registration successful! Welcome to Travel Tribe!',
            'user': user.to_dict(),
            'token': token
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Registration failed', 'message': str(e)}), 500

@auth_bp.route('/login', methods=['POST'])
def login():
    """Login user."""
    try:
        data = request.get_json()
        
        if not data.get('email') or not data.get('password'):
            return jsonify({'error': 'Email and password are required'}), 400
        
        user = User.get_by_email(data['email'].lower().strip())
        
        if not user or not user.check_password(data['password']):
            return jsonify({'error': 'Invalid email or password'}), 401
        
        if not user.is_active:
            return jsonify({'error': 'Your account has been deactivated. Please contact support.'}), 401
        
        # Generate JWT token
        token = jwt.encode({
            'user_id': user.id,
            'email': user.email,
            'exp': datetime.utcnow() + timedelta(days=30)  # 30 days for users
        }, JWT_SECRET, algorithm='HS256')
        
        # Update last login
        user.update_last_login()
        
        return jsonify({
            'message': 'Login successful! Welcome back!',
            'user': user.to_dict(),
            'token': token
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Login failed', 'message': str(e)}), 500

@auth_bp.route('/profile', methods=['GET'])
@token_required
def get_profile(current_user):
    """Get current user's profile."""
    try:
        return jsonify({
            'user': current_user.to_dict()
        }), 200
    except Exception as e:
        return jsonify({'error': 'Failed to fetch profile', 'message': str(e)}), 500

@auth_bp.route('/profile', methods=['PUT'])
@token_required
def update_profile(current_user):
    """Update current user's profile."""
    try:
        data = request.get_json()
        
        # Update allowed fields
        allowed_fields = [
            'first_name', 'last_name', 'phone', 'country', 'avatar',
            'date_of_birth', 'gender', 'preferred_language', 'currency_preference',
            'newsletter_subscribed', 'email_notifications', 'activity_preferences'
        ]
        
        for field in allowed_fields:
            if field in data:
                if field == 'activity_preferences':
                    current_user.set_activity_preferences(data[field])
                elif field in ['first_name', 'last_name'] and data[field]:
                    setattr(current_user, field, data[field].strip())
                elif field == 'date_of_birth' and data[field]:
                    # Parse date string
                    try:
                        date_obj = datetime.strptime(data[field], '%Y-%m-%d').date()
                        setattr(current_user, field, date_obj)
                    except:
                        return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400
                else:
                    setattr(current_user, field, data[field])
        
        current_user.save()
        
        return jsonify({
            'message': 'Profile updated successfully',
            'user': current_user.to_dict()
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to update profile', 'message': str(e)}), 500

@auth_bp.route('/change-password', methods=['POST'])
@token_required
def change_password(current_user):
    """Change user's password."""
    try:
        data = request.get_json()
        
        if not data.get('current_password') or not data.get('new_password'):
            return jsonify({'error': 'Current password and new password are required'}), 400
        
        # Verify current password
        if not current_user.check_password(data['current_password']):
            return jsonify({'error': 'Current password is incorrect'}), 400
        
        # Validate new password
        is_valid, message = validate_password(data['new_password'])
        if not is_valid:
            return jsonify({'error': message}), 400
        
        # Validate confirm password if provided
        if 'confirm_password' in data and data['new_password'] != data['confirm_password']:
            return jsonify({'error': 'New passwords do not match'}), 400
        
        # Update password
        current_user.set_password(data['new_password'])
        current_user.save()
        
        return jsonify({
            'message': 'Password changed successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to change password', 'message': str(e)}), 500

@auth_bp.route('/logout', methods=['POST'])
@token_required
def logout(current_user):
    """Logout user (client should remove token)."""
    try:
        # In a stateless JWT system, logout is handled client-side
        # But we can log this action or invalidate token if needed
        
        return jsonify({
            'message': 'Logged out successfully'
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Logout failed', 'message': str(e)}), 500

@auth_bp.route('/verify-token', methods=['POST'])
def verify_token():
    """Verify if a JWT token is valid."""
    try:
        token = request.headers.get('Authorization')
        
        if not token:
            return jsonify({'valid': False, 'error': 'Token is missing'}), 401
        
        # Remove 'Bearer ' prefix if present
        if token.startswith('Bearer '):
            token = token[7:]
        
        data = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        user = User.get_by_id(data['user_id'])
        
        if not user or not user.is_active:
            return jsonify({'valid': False, 'error': 'Invalid token'}), 401
        
        return jsonify({
            'valid': True,
            'user': user.to_dict()
        }), 200
        
    except jwt.ExpiredSignatureError:
        return jsonify({'valid': False, 'error': 'Token has expired'}), 401
    except jwt.InvalidTokenError:
        return jsonify({'valid': False, 'error': 'Invalid token'}), 401
    except Exception as e:
        return jsonify({'valid': False, 'error': str(e)}), 500

@auth_bp.route('/users', methods=['GET'])
def get_users():
    """Get all users (for admin purposes - should be protected in production)."""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)
        
        users = User.get_all_users(page=page, per_page=per_page)
        
        return jsonify({
            'users': [user.to_dict() for user in users.items],
            'pagination': {
                'page': users.page,
                'pages': users.pages,
                'per_page': users.per_page,
                'total': users.total,
                'has_next': users.has_next,
                'has_prev': users.has_prev
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to fetch users', 'message': str(e)}), 500
