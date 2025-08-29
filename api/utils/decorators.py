"""
Decorators for API authentication and validation
"""
from functools import wraps
from flask import request, jsonify
import os


def require_api_key(f):
    """
    Decorator that requires an API key to access the endpoint.
    API key can be provided via:
    - Header: 'api_key' or 'x-api-key'
    - Query parameter: 'api_key'
    - JSON body: 'api_key'
    """
    @wraps(f)
    def decorated_function(*args, **kwargs):
        # Get API key from various sources
        api_key = None
        
        # Check headers first
        api_key = request.headers.get('api_key') or request.headers.get('x-api-key')
        
        # Check query parameters
        if not api_key:
            api_key = request.args.get('api_key')
        
        # Check JSON body for POST requests
        if not api_key and request.is_json:
            data = request.get_json()
            if data and isinstance(data, dict):
                api_key = data.get('api_key')
        
        # For development, allow requests without API key
        # You can set REQUIRE_API_KEY=true in environment to enforce it
        require_key = os.environ.get('REQUIRE_API_KEY', 'false').lower() == 'true'
        
        if require_key and not api_key:
            return jsonify({
                'status': 'error',
                'message': 'API key required. Provide it via header, query param, or JSON body.'
            }), 401
        
        # If API key is provided, you can validate it here
        # For now, we'll accept any non-empty key
        if api_key and require_key:
            # Add your API key validation logic here
            # For example, check against a database or predefined keys
            valid_keys = os.environ.get('VALID_API_KEYS', '').split(',')
            if valid_keys and api_key not in valid_keys:
                return jsonify({
                    'status': 'error',
                    'message': 'Invalid API key'
                }), 401
        
        return f(*args, **kwargs)
    
    return decorated_function


def validate_json(required_fields=None):
    """
    Decorator that validates JSON input and required fields
    """
    if required_fields is None:
        required_fields = []
    
    def decorator(f):
        @wraps(f)
        def decorated_function(*args, **kwargs):
            # Check if request has JSON
            if not request.is_json:
                return jsonify({
                    'status': 'error',
                    'message': 'Request must contain JSON data'
                }), 400
            
            data = request.get_json()
            
            # Check if JSON is valid
            if not data:
                return jsonify({
                    'status': 'error',
                    'message': 'Invalid JSON data'
                }), 400
            
            # Check required fields
            missing_fields = []
            for field in required_fields:
                if field not in data or not data[field]:
                    missing_fields.append(field)
            
            if missing_fields:
                return jsonify({
                    'status': 'error',
                    'message': f'Missing required fields: {", ".join(missing_fields)}'
                }), 400
            
            return f(*args, **kwargs)
        
        return decorated_function
    return decorator
