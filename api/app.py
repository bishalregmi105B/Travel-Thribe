from flask import Flask, jsonify
from flask_cors import CORS
from database import db, ma
from config import config

# Import all blueprints
from routes import (
    countries_bp, places_bp, reviews_bp, categories_bp, images_bp,
    tags_bp, weather_bp, events_bp, tips_bp, search_bp, dashboard_bp, auth_bp,
    service_providers_bp, accommodations_bp, local_services_bp, guide_services_bp,
    bookings_bp, user_bookings_bp, user_favorites_bp
)

# Import AI routes
try:
    from addition_routes.ai_routes import ai_bp
    from addition_routes.ai_call_routes import ai_call_bp
    AI_ROUTES_AVAILABLE = True
except ImportError:
    AI_ROUTES_AVAILABLE = False
    print("Warning: AI routes not available")

# Import Audio Generation routes
try:
    from audio_generation import audio_bp
    AUDIO_ROUTES_AVAILABLE = True
    print("✅ Audio generation routes imported successfully")
    print(f"   - Blueprint name: {audio_bp.name}")
    print(f"   - URL prefix: {audio_bp.url_prefix}")
except ImportError as e:
    AUDIO_ROUTES_AVAILABLE = False
    print(f"⚠️  Warning: Audio generation routes not available - {str(e)}")
except Exception as e:
    AUDIO_ROUTES_AVAILABLE = False
    print(f"❌ Error importing audio generation routes: {str(e)}")

# Import AI Guide routes
try:
    from routes.ai_guide import ai_guide_bp
    AI_GUIDE_ROUTES_AVAILABLE = True
    print("✅ AI Guide routes imported successfully")
except ImportError as e:
    AI_GUIDE_ROUTES_AVAILABLE = False
    print(f"⚠️  Warning: AI Guide routes not available - {str(e)}")
except Exception as e:
    AI_GUIDE_ROUTES_AVAILABLE = False
    print(f"❌ Error importing AI Guide routes: {str(e)}")

def create_app(config_name='development'):
    app = Flask(__name__)
    
    # Load configuration
    app.config.from_object(config[config_name])
    
    # Setup CORS - Allow all origins in development, specific origins in production
    cors_origins = app.config.get('CORS_ORIGINS', ["http://localhost:3000"])
    
    # More comprehensive CORS setup
    CORS(app, resources={
        r"/api/*": {
            "origins": cors_origins,
            "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
            "allow_headers": ["Content-Type", "Authorization", "X-Requested-With"],
            "supports_credentials": True
        }
    })
    
    # Also explicitly allow CORS for all routes (including audio generation)
    CORS(app, origins=cors_origins)
    
    # Initialize database
    db.init_app(app)
    ma.init_app(app)
    
    # Original routes
    app.register_blueprint(countries_bp, url_prefix='/api/v1/countries')
    app.register_blueprint(places_bp, url_prefix='/api/v1/places')
    app.register_blueprint(reviews_bp, url_prefix='/api/v1/reviews')
    app.register_blueprint(categories_bp, url_prefix='/api/v1/categories')
    app.register_blueprint(images_bp, url_prefix='/api/v1/images')
    app.register_blueprint(tags_bp, url_prefix='/api/v1/tags')
    app.register_blueprint(weather_bp, url_prefix='/api/v1/weather')
    app.register_blueprint(events_bp, url_prefix='/api/v1/events')
    app.register_blueprint(tips_bp, url_prefix='/api/v1/tips')
    app.register_blueprint(search_bp, url_prefix='/api/v1/search')
    app.register_blueprint(dashboard_bp, url_prefix='/api/v1/dashboard')
    app.register_blueprint(auth_bp, url_prefix='/api/v1/auth')

    # Service provider routes
    app.register_blueprint(service_providers_bp, url_prefix='/api/v1/service-providers')
    app.register_blueprint(accommodations_bp, url_prefix='/api/v1/accommodations')
    app.register_blueprint(local_services_bp, url_prefix='/api/v1/services')
    app.register_blueprint(guide_services_bp, url_prefix='/api/v1/guides')
    app.register_blueprint(bookings_bp, url_prefix='/api/v1/bookings')

    # User routes
    app.register_blueprint(user_bookings_bp, url_prefix='/api/v1/bookings')
    app.register_blueprint(user_favorites_bp, url_prefix='/api/v1/favorites')

    # AI routes (if available)
    if AI_ROUTES_AVAILABLE:
        app.register_blueprint(ai_bp, url_prefix='/api/v1/ai')
        app.register_blueprint(ai_call_bp, url_prefix='/api/v1/ai-call')
    
    # Audio Generation routes (if available)
    if AUDIO_ROUTES_AVAILABLE:
        app.register_blueprint(audio_bp)  # Uses its own url_prefix='/api/audio_generation'
        print("✅ Audio generation blueprint registered successfully")
        print(f"   - Available at: {audio_bp.url_prefix}")
        print(f"   - Endpoints: /generate, /voices, /languages, /audio/<filename>, etc.")
        
        # Register user videos blueprint for main database integration
        try:
            from routes.user_videos import user_videos_bp
            app.register_blueprint(user_videos_bp, url_prefix='/api/audio_generation')
            print("✅ User videos blueprint registered successfully")
            print(f"   - Available at: /api/audio_generation")
            print(f"   - Endpoints: /user-videos, /job-status/<job_id>")
        except ImportError as e:
            print(f"⚠️  User videos routes not registered: {e}")
    else:
        print("⚠️  Audio generation routes not registered (not available)")

    # AI Guide routes (if available)
    if AI_GUIDE_ROUTES_AVAILABLE:
        app.register_blueprint(ai_guide_bp, url_prefix='/api/v1/ai-guide')
        print("✅ AI Guide blueprint registered successfully")
        print(f"   - Available at: /api/v1/ai-guide")
        print(f"   - Endpoints: /analyze, /suggestions, /categories")
    else:
        print("⚠️  AI Guide routes not registered (not available)")
    
    # Error handlers
    @app.errorhandler(400)
    def bad_request(error):
        return jsonify({'error': 'Bad request', 'message': str(error.description)}), 400

    @app.errorhandler(401)
    def unauthorized(error):
        return jsonify({'error': 'Unauthorized', 'message': 'Authentication required'}), 401

    @app.errorhandler(403)
    def forbidden(error):
        return jsonify({'error': 'Forbidden', 'message': 'Access denied'}), 403

    @app.errorhandler(404)
    def not_found(error):
        return jsonify({'error': 'Not found', 'message': 'Resource not found'}), 404

    @app.errorhandler(405)
    def method_not_allowed(error):
        return jsonify({'error': 'Method not allowed', 'message': 'HTTP method not allowed for this endpoint'}), 405

    @app.errorhandler(500)
    def internal_error(error):
        return jsonify({'error': 'Internal server error', 'message': 'An unexpected error occurred'}), 500

    # Health check endpoint
    @app.route('/health')
    def health_check():
        return jsonify({'status': 'healthy', 'message': 'API is running'})

    # API info endpoint
    @app.route('/api/v1')
    def api_info():
        endpoints = {
            'countries': '/api/v1/countries',
            'places': '/api/v1/places',
            'reviews': '/api/v1/reviews',
            'categories': '/api/v1/categories',
            'images': '/api/v1/images',
            'tags': '/api/v1/tags',
            'weather': '/api/v1/weather',
            'events': '/api/v1/events',
            'tips': '/api/v1/tips',
            'search': '/api/v1/search',
            'dashboard': '/api/v1/dashboard',
            'auth': '/api/v1/auth',
            'bookings': '/api/v1/bookings',
            'favorites': '/api/v1/favorites'
        }
        
        # Add AI endpoints if available
        if AI_ROUTES_AVAILABLE:
            endpoints.update({
                'ai': '/api/v1/ai',
                'ai-call': '/api/v1/ai-call'
            })
        
        # Add Audio Generation endpoints if available
        if AUDIO_ROUTES_AVAILABLE:
            endpoints.update({
                'audio-generation': '/api/audio_generation'
            })
        
        # Add AI Guide endpoints if available
        if AI_GUIDE_ROUTES_AVAILABLE:
            endpoints.update({
                'ai-guide': '/api/v1/ai-guide'
            })
        
        return jsonify({
            'name': app.config.get('API_TITLE', 'Nepal Tourism API'),
            'version': app.config.get('API_VERSION', 'v1'),
            'endpoints': endpoints
        })

    return app

if __name__ == '__main__':
    app = create_app()
    app.run(debug=True, host='0.0.0.0', port=5000)