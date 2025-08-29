from .countries import countries_bp
from .places import places_bp
from .reviews import reviews_bp
from .categories import categories_bp
from .images import images_bp
from .tags import tags_bp
from .weather import weather_bp
from .events import events_bp
from .tips import tips_bp
from .search import search_bp
from .dashboard import dashboard_bp
from .auth import auth_bp

# Service provider routes
from .service_providers import service_providers_bp
from .accommodations import accommodations_bp
from .local_services import local_services_bp
from .guide_services import guide_services_bp
from .bookings import bookings_bp

# User routes
from .user_bookings import user_bookings_bp
from .user_favorites import user_favorites_bp

__all__ = [
    'countries_bp',
    'places_bp',
    'reviews_bp',
    'categories_bp',
    'images_bp',
    'tags_bp',
    'weather_bp',
    'events_bp',
    'tips_bp',
    'search_bp',
    'dashboard_bp',
    'auth_bp',
    # Service provider routes
    'service_providers_bp',
    'accommodations_bp',
    'local_services_bp',
    'guide_services_bp',
    'bookings_bp',
    # User routes
    'user_bookings_bp',
    'user_favorites_bp',
]
