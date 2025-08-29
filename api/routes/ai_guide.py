from flask import Blueprint, request, jsonify
import json
import logging
from typing import Dict, List, Any, Optional
from sqlalchemy import or_, and_, func
from database import db
from models import (
    Place, Accommodation, GuideService, LocalService, ServiceProvider,
    PlaceCategory, Country, State, City, PlaceReview, PlaceEvent, PlaceTip
)

# Import g4f for AI processing
try:
    from g4f.client import Client as G4FClient
    g4f_available = True
except ImportError:
    g4f_available = False
    logging.warning("g4f library not available. AI Guide will have limited functionality.")

ai_guide_bp = Blueprint('ai_guide', __name__)
logger = logging.getLogger(__name__)

# Database schema for AI context
DB_SCHEMA_CONTEXT = """
DATABASE SCHEMA INFORMATION:

PLACES TABLE:
- id, name, slug, short_description, full_description
- category_id (links to PlaceCategory), city_id, state_id, country_id
- address, latitude, longitude, altitude_meters
- phone, email, website, opening_hours, best_time_to_visit
- estimated_duration, difficulty_level (Easy/Moderate/Challenging/Expert)
- entry_fee, currency_code, is_free
- average_rating (0-5), total_reviews, popularity_score
- has_parking, has_restrooms, has_restaurant, has_gift_shop, is_wheelchair_accessible, allows_pets, has_wifi, has_guided_tours
- featured, status (Published/Draft/Archived)

ACCOMMODATIONS TABLE:
- id, provider_id, name, slug, accommodation_type
- accommodation_type: Hotel/Guesthouse/Lodge/Resort/Homestay/Hostel/Camping
- description, short_description, address, city_id, state_id, country_id
- price_per_night, currency_code, price_range (Budget/Mid-range/Luxury)
- total_rooms, max_guests, amenities (JSON array)
- has_wifi, has_parking, has_restaurant, has_room_service, has_laundry
- has_ac, has_hot_water, pet_friendly, has_generator
- average_rating, total_reviews, total_bookings

GUIDE_SERVICES TABLE:
- id, provider_id, guide_name, slug, guide_type
- guide_type: Trekking Guide/Cultural Guide/Wildlife Guide/Mountain Guide/City Guide/Adventure Guide/Photography Guide
- age, gender, photo_url, bio, experience_years
- languages (JSON array), specializations (JSON array), expertise_areas (JSON array)
- certifications (JSON array), license_number, first_aid_certified
- daily_rate, hourly_rate, currency_code
- max_group_size, equipment_provided (JSON array)
- transportation_provided, accommodation_arranged, meal_arrangement

LOCAL_SERVICES TABLE:
- id, provider_id, name, slug, service_type, category
- service_type: Tour Package/Transportation/Equipment Rental/Food Service/Shopping/Photography/Cultural Experience/Adventure Activity
- description, short_description, base_price, currency_code
- pricing_type: Per Person/Per Group/Per Day/Per Hour/Fixed
- price_range: Budget/Mid-range/Premium
- duration_hours, max_capacity, min_advance_booking
- service_area (JSON array), pickup_available, pickup_locations (JSON array)
- inclusions (JSON array), exclusions (JSON array), requirements (JSON array)

PLACE_CATEGORIES TABLE:
- id, name, slug, description, icon, color_code
- parent_id (for subcategories), places_count

COUNTRIES, STATES, CITIES TABLES:
- Standard location hierarchy with names, codes, and geographical info

PLACE_REVIEWS TABLE:
- place_id, user_name, rating (1-5), title, review_text, visit_date, status

PLACE_EVENTS TABLE:
- place_id, name, description, event_type, start_date, end_date
- ticket_price, contact_info, status

PLACE_TIPS TABLE:
- place_id, title, tip_text, category, difficulty_level, estimated_time

SERVICE_PROVIDERS TABLE:
- id, business_name, owner_name, email, business_type
- verification_status, average_rating, total_reviews
"""

SYSTEM_PROMPT = f"""
You are an intelligent tourism assistant for Nepal. Your task is to analyze user travel queries and generate structured search parameters to find relevant places, accommodations, guides, and services.

{DB_SCHEMA_CONTEXT}

INSTRUCTIONS:
1. Analyze the user's travel query/prompt
2. Extract key information: location, activity type, preferences, budget, dates, group size, etc.
3. Generate a comprehensive search strategy as JSON
4. Be smart about inferring related needs (e.g., if someone wants trekking, they might need guides, accommodation, equipment)

RESPONSE FORMAT (JSON):
{{
  "analysis": {{
    "intent": "brief description of what user wants",
    "location": "extracted location (country/state/city)",
    "activity_type": "main activity/interest",
    "budget_level": "budget/mid-range/luxury or null",
    "duration": "estimated duration or null",
    "group_size": "estimated group size or null",
    "special_requirements": ["list of special needs"]
  }},
  "search_strategy": {{
    "places": {{
      "search_terms": ["list of keywords"],
      "categories": ["relevant category names"],
      "difficulty_level": "Easy/Moderate/Challenging/Expert or null",
      "location_filters": {{
        "country": "country name or null",
        "state": "state name or null", 
        "city": "city name or null"
      }},
      "features_required": ["parking", "restroom", "restaurant", "gift_shop", "accessible", "pets", "wifi", "guided_tours"],
      "price_range": {{"min": 0, "max": 1000}}
    }},
    "accommodations": {{
      "search_terms": ["keywords"],
      "accommodation_types": ["Hotel", "Lodge", etc.],
      "price_range": "Budget/Mid-range/Luxury",
      "amenities_required": ["wifi", "parking", "restaurant"],
      "location_filters": {{"city": "city name"}}
    }},
    "guides": {{
      "search_terms": ["keywords"],
      "guide_types": ["Trekking Guide", "Cultural Guide", etc.],
      "specializations": ["specific skills/areas"],
      "languages": ["required languages"],
      "certifications_required": true/false
    }},
    "services": {{
      "search_terms": ["keywords"],
      "service_types": ["Tour Package", "Transportation", etc.],
      "price_range": "Budget/Mid-range/Premium",
      "requirements": ["specific needs"]
    }}
  }},
  "recommendations": {{
    "suggested_itinerary": ["day-by-day suggestions"],
    "essential_tips": ["important travel tips"],
    "best_time": "recommended time to visit",
    "estimated_budget": "budget estimation"
  }}
}}

ONLY return valid JSON. NO additional text or explanation.
"""

def generate_ai_analysis(user_prompt: str) -> Optional[Dict]:
    """Generate AI analysis of user travel prompt"""
    if not g4f_available:
        return None
    
    try:
        client = G4FClient()
        
        response = client.chat.completions.create(
            model="gpt-5",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt}
            ],
            provider="PollinationsAI"
        )
        
        ai_response = response.choices[0].message.content
        logger.info(f"AI Response: {ai_response}")
        
        # Clean and parse JSON
        json_start = ai_response.find('{')
        json_end = ai_response.rfind('}') + 1
        
        if json_start == -1 or json_end == 0:
            logger.error("No JSON found in AI response")
            return None
            
        json_str = ai_response[json_start:json_end]
        analysis = json.loads(json_str)
        
        return analysis
        
    except Exception as e:
        logger.error(f"Error in AI analysis: {e}")
        return None

def search_places(search_params: Dict) -> List[Dict]:
    """Search places based on AI-generated parameters with flexible matching"""
    try:
        query = Place.query.filter_by(status='Published')
        
        # Text search with flexible matching
        if search_params.get('search_terms'):
            search_conditions = []
            for term in search_params['search_terms']:
                term = term.strip()
                if term:
                    # Case-insensitive partial matching
                    search_conditions.extend([
                        Place.name.ilike(f'%{term}%'),
                        Place.short_description.ilike(f'%{term}%'),
                        Place.full_description.ilike(f'%{term}%')
                    ])
            
            if search_conditions:
                query = query.filter(or_(*search_conditions))
        
        # Category filter with flexible matching
        if search_params.get('categories'):
            category_conditions = []
            for cat_name in search_params['categories']:
                cat_name = cat_name.strip()
                if cat_name:
                    category_conditions.append(PlaceCategory.name.ilike(f'%{cat_name}%'))
            
            if category_conditions:
                categories = PlaceCategory.query.filter(or_(*category_conditions)).all()
                if categories:
                    category_ids = [cat.id for cat in categories]
                    query = query.filter(Place.category_id.in_(category_ids))
        
        # Location filters with flexible matching
        location_filters = search_params.get('location_filters', {})
        if location_filters.get('country'):
            country_name = location_filters['country'].strip()
            # Try exact match first, then partial match
            country = Country.query.filter(Country.name.ilike(f'%{country_name}%')).first()
            if country:
                query = query.filter_by(country_id=country.id)
        
        if location_filters.get('state'):
            state_name = location_filters['state'].strip()
            state = State.query.filter(State.name.ilike(f'%{state_name}%')).first()
            if state:
                query = query.filter_by(state_id=state.id)
                
        if location_filters.get('city'):
            city_name = location_filters['city'].strip()
            city = City.query.filter(City.name.ilike(f'%{city_name}%')).first()
            if city:
                query = query.filter_by(city_id=city.id)
        
        # Difficulty level
        if search_params.get('difficulty_level'):
            query = query.filter_by(difficulty_level=search_params['difficulty_level'])
        
        # Price range
        price_range = search_params.get('price_range', {})
        if price_range.get('min') is not None:
            query = query.filter(Place.entry_fee >= price_range['min'])
        if price_range.get('max') is not None:
            query = query.filter(Place.entry_fee <= price_range['max'])
        
        # Features required
        features = search_params.get('features_required', [])
        if 'parking' in features:
            query = query.filter_by(has_parking=True)
        if 'restroom' in features:
            query = query.filter_by(has_restrooms=True)
        if 'restaurant' in features:
            query = query.filter_by(has_restaurant=True)
        if 'gift_shop' in features:
            query = query.filter_by(has_gift_shop=True)
        if 'accessible' in features:
            query = query.filter_by(is_wheelchair_accessible=True)
        if 'pets' in features:
            query = query.filter_by(allows_pets=True)
        if 'wifi' in features:
            query = query.filter_by(has_wifi=True)
        if 'guided_tours' in features:
            query = query.filter_by(has_guided_tours=True)
        
        # Sort by rating and popularity
        query = query.order_by(
            Place.average_rating.desc(),
            Place.popularity_score.desc()
        ).limit(20)
        
        places = query.all()
        
        # Fallback search if no results found
        if not places and search_params.get('search_terms'):
            logger.info("No places found, trying fallback search...")
            fallback_query = Place.query.filter_by(status='Published')
            
            # Try broader search with any matching term
            search_terms = search_params['search_terms']
            if search_terms:
                broad_conditions = []
                for term in search_terms:
                    term = term.strip()
                    if len(term) >= 3:  # Only search terms with 3+ characters
                        broad_conditions.extend([
                            Place.name.ilike(f'%{term}%'),
                            Place.short_description.ilike(f'%{term}%')
                        ])
                
                if broad_conditions:
                    fallback_query = fallback_query.filter(or_(*broad_conditions))
                    fallback_query = fallback_query.order_by(
                        Place.average_rating.desc(),
                        Place.popularity_score.desc()
                    ).limit(10)
                    places = fallback_query.all()
        
        return [place.to_dict(include_relations=True) for place in places]
        
    except Exception as e:
        logger.error(f"Error searching places: {e}")
        return []

def search_accommodations(search_params: Dict) -> List[Dict]:
    """Search accommodations based on AI-generated parameters"""
    try:
        query = Accommodation.query.filter_by(is_active=True)
        
        # Text search with flexible matching
        if search_params.get('search_terms'):
            search_conditions = []
            for term in search_params['search_terms']:
                term = term.strip()
                if term:
                    search_conditions.extend([
                        Accommodation.name.ilike(f'%{term}%'),
                        Accommodation.description.ilike(f'%{term}%'),
                        Accommodation.short_description.ilike(f'%{term}%')
                    ])
            
            if search_conditions:
                query = query.filter(or_(*search_conditions))
        
        # Accommodation types
        if search_params.get('accommodation_types'):
            query = query.filter(Accommodation.accommodation_type.in_(search_params['accommodation_types']))
        
        # Price range
        if search_params.get('price_range'):
            query = query.filter_by(price_range=search_params['price_range'])
        
        # Location filters with flexible matching
        location_filters = search_params.get('location_filters', {})
        if location_filters.get('city'):
            city_name = location_filters['city'].strip()
            city = City.query.filter(City.name.ilike(f'%{city_name}%')).first()
            if city:
                query = query.filter_by(city_id=city.id)
        
        # Amenities (simplified check)
        amenities = search_params.get('amenities_required', [])
        if 'wifi' in amenities:
            query = query.filter_by(has_wifi=True)
        if 'parking' in amenities:
            query = query.filter_by(has_parking=True)
        if 'restaurant' in amenities:
            query = query.filter_by(has_restaurant=True)
        
        query = query.order_by(Accommodation.average_rating.desc()).limit(15)
        accommodations = query.all()
        
        # Fallback search if no results found
        if not accommodations and search_params.get('search_terms'):
            logger.info("No accommodations found, trying fallback search...")
            fallback_query = Accommodation.query.filter_by(is_active=True)
            
            search_terms = search_params['search_terms']
            if search_terms:
                broad_conditions = []
                for term in search_terms:
                    term = term.strip()
                    if len(term) >= 3:
                        broad_conditions.extend([
                            Accommodation.name.ilike(f'%{term}%'),
                            Accommodation.accommodation_type.ilike(f'%{term}%')
                        ])
                
                if broad_conditions:
                    fallback_query = fallback_query.filter(or_(*broad_conditions))
                    fallback_query = fallback_query.order_by(Accommodation.average_rating.desc()).limit(10)
                    accommodations = fallback_query.all()
        
        return [acc.to_dict() for acc in accommodations]
        
    except Exception as e:
        logger.error(f"Error searching accommodations: {e}")
        return []

def search_guides(search_params: Dict) -> List[Dict]:
    """Search guide services based on AI-generated parameters"""
    try:
        query = GuideService.query.filter_by(is_active=True)
        
        # Text search with flexible matching
        if search_params.get('search_terms'):
            search_conditions = []
            for term in search_params['search_terms']:
                term = term.strip()
                if term:
                    search_conditions.extend([
                        GuideService.guide_name.ilike(f'%{term}%'),
                        GuideService.bio.ilike(f'%{term}%'),
                        GuideService.guide_type.ilike(f'%{term}%')
                    ])
            
            if search_conditions:
                query = query.filter(or_(*search_conditions))
        
        # Guide types
        if search_params.get('guide_types'):
            query = query.filter(GuideService.guide_type.in_(search_params['guide_types']))
        
        # Certifications
        if search_params.get('certifications_required'):
            query = query.filter_by(first_aid_certified=True)
        
        query = query.order_by(GuideService.average_rating.desc()).limit(15)
        guides = query.all()
        
        # Fallback search if no results found
        if not guides and search_params.get('search_terms'):
            logger.info("No guides found, trying fallback search...")
            fallback_query = GuideService.query.filter_by(is_active=True)
            
            search_terms = search_params['search_terms']
            if search_terms:
                broad_conditions = []
                for term in search_terms:
                    term = term.strip()
                    if len(term) >= 3:
                        broad_conditions.extend([
                            GuideService.guide_name.ilike(f'%{term}%'),
                            GuideService.guide_type.ilike(f'%{term}%')
                        ])
                
                if broad_conditions:
                    fallback_query = fallback_query.filter(or_(*broad_conditions))
                    fallback_query = fallback_query.order_by(GuideService.average_rating.desc()).limit(10)
                    guides = fallback_query.all()
        
        return [guide.to_dict() for guide in guides]
        
    except Exception as e:
        logger.error(f"Error searching guides: {e}")
        return []

def search_services(search_params: Dict) -> List[Dict]:
    """Search local services based on AI-generated parameters"""
    try:
        query = LocalService.query.filter_by(is_active=True)
        
        # Text search with flexible matching
        if search_params.get('search_terms'):
            search_conditions = []
            for term in search_params['search_terms']:
                term = term.strip()
                if term:
                    search_conditions.extend([
                        LocalService.name.ilike(f'%{term}%'),
                        LocalService.description.ilike(f'%{term}%'),
                        LocalService.short_description.ilike(f'%{term}%'),
                        LocalService.service_type.ilike(f'%{term}%')
                    ])
            
            if search_conditions:
                query = query.filter(or_(*search_conditions))
        
        # Service types
        if search_params.get('service_types'):
            query = query.filter(LocalService.service_type.in_(search_params['service_types']))
        
        # Price range
        if search_params.get('price_range'):
            query = query.filter_by(price_range=search_params['price_range'])
        
        query = query.order_by(LocalService.average_rating.desc()).limit(15)
        services = query.all()
        
        # Fallback search if no results found
        if not services and search_params.get('search_terms'):
            logger.info("No services found, trying fallback search...")
            fallback_query = LocalService.query.filter_by(is_active=True)
            
            search_terms = search_params['search_terms']
            if search_terms:
                broad_conditions = []
                for term in search_terms:
                    term = term.strip()
                    if len(term) >= 3:
                        broad_conditions.extend([
                            LocalService.name.ilike(f'%{term}%'),
                            LocalService.service_type.ilike(f'%{term}%')
                        ])
                
                if broad_conditions:
                    fallback_query = fallback_query.filter(or_(*broad_conditions))
                    fallback_query = fallback_query.order_by(LocalService.average_rating.desc()).limit(10)
                    services = fallback_query.all()
        
        return [service.to_dict() for service in services]
        
    except Exception as e:
        logger.error(f"Error searching services: {e}")
        return []

@ai_guide_bp.route('/analyze', methods=['POST'])
def analyze_travel_prompt():
    """Analyze user travel prompt and return structured travel plan"""
    try:
        data = request.get_json()
        if not data or 'prompt' not in data:
            return jsonify({
                'status': 'error',
                'message': 'Missing required parameter: prompt'
            }), 400
        
        user_prompt = data.get('prompt', '').strip()
        if not user_prompt:
            return jsonify({
                'status': 'error',
                'message': 'Prompt cannot be empty'
            }), 400
        
        logger.info(f"Processing travel prompt: {user_prompt}")
        
        # Generate AI analysis
        ai_analysis = generate_ai_analysis(user_prompt)
        
        if not ai_analysis:
            return jsonify({
                'status': 'error',
                'message': 'Failed to analyze prompt. AI service unavailable.'
            }), 500
        
        # Extract search strategy
        search_strategy = ai_analysis.get('search_strategy', {})
        
        # Search database based on AI analysis
        results = {
            'places': [],
            'accommodations': [],
            'guides': [],
            'services': []
        }
        
        if search_strategy.get('places'):
            results['places'] = search_places(search_strategy['places'])
        
        if search_strategy.get('accommodations'):
            results['accommodations'] = search_accommodations(search_strategy['accommodations'])
        
        if search_strategy.get('guides'):
            results['guides'] = search_guides(search_strategy['guides'])
        
        if search_strategy.get('services'):
            results['services'] = search_services(search_strategy['services'])
        
        # Calculate totals
        total_results = sum(len(results[key]) for key in results.keys())
        
        return jsonify({
            'status': 'success',
            'user_prompt': user_prompt,
            'ai_analysis': ai_analysis,
            'results': results,
            'summary': {
                'total_results': total_results,
                'places_found': len(results['places']),
                'accommodations_found': len(results['accommodations']),
                'guides_found': len(results['guides']),
                'services_found': len(results['services'])
            }
        })
        
    except Exception as e:
        logger.error(f"Error in AI guide analysis: {e}")
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

@ai_guide_bp.route('/suggestions', methods=['GET'])
def get_travel_suggestions():
    """Get sample travel prompts for user inspiration"""
    suggestions = [
        "I want to go trekking in the Himalayas for 10 days with a group of 4 friends",
        "Planning a cultural tour of Kathmandu valley for 3 days, need accommodation and guide",
        "Looking for wildlife safari experience in Chitwan National Park",
        "Want to explore Pokhara lakes and mountains, budget travel for couples",
        "Adventure activities near Everest Base Camp, need experienced mountain guide",
        "Family-friendly places to visit in Nepal with kids, comfortable accommodation",
        "Photography tour of ancient temples and architecture",
        "Spiritual journey to Buddhist monasteries and meditation centers",
        "White water rafting and adventure sports, mid-range budget",
        "Honeymoon destinations in Nepal with luxury resorts"
    ]
    
    return jsonify({
        'status': 'success',
        'suggestions': suggestions
    })

@ai_guide_bp.route('/categories', methods=['GET'])
def get_available_categories():
    """Get available categories for filtering"""
    try:
        categories = PlaceCategory.query.all()
        guide_types = db.session.query(GuideService.guide_type).distinct().all()
        service_types = db.session.query(LocalService.service_type).distinct().all()
        accommodation_types = db.session.query(Accommodation.accommodation_type).distinct().all()
        
        return jsonify({
            'status': 'success',
            'categories': {
                'places': [cat.to_dict() for cat in categories],
                'guide_types': [gt[0] for gt in guide_types if gt[0]],
                'service_types': [st[0] for st in service_types if st[0]],
                'accommodation_types': [at[0] for at in accommodation_types if at[0]]
            }
        })
        
    except Exception as e:
        logger.error(f"Error getting categories: {e}")
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500
