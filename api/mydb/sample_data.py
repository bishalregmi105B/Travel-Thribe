#!/usr/bin/env python3

"""
Sample data generator for Nepal Tourism API
This script populates the database with sample data for testing
"""

from app import create_app
from database import db
from models.country import Country, State, City
from models.category import PlaceCategory
from models.place import Place
from models.tag import PlaceTag
from models.review import PlaceReview

def create_sample_data():
    """Create sample data for testing the API"""
    
    # Create Nepal country
    nepal = Country(
        name='Nepal',
        iso_code='NP',
        iso3_code='NPL',
        continent='Asia',
        currency_code='NPR',
        phone_code='+977',
        timezone_offset='+05:45'
    )
    nepal.save()
    
    # Create states/provinces
    bagmati = State(country_id=nepal.id, name='Bagmati Province', code='BAG')
    gandaki = State(country_id=nepal.id, name='Gandaki Province', code='GAN')
    koshi = State(country_id=nepal.id, name='Koshi Province', code='KOS')
    
    bagmati.save()
    gandaki.save()
    koshi.save()
    
    # Create cities
    kathmandu = City(
        country_id=nepal.id, 
        state_id=bagmati.id, 
        name='Kathmandu',
        latitude=27.7172,
        longitude=85.3240,
        population=1442271,
        elevation_meters=1400
    )
    pokhara = City(
        country_id=nepal.id,
        state_id=gandaki.id,
        name='Pokhara', 
        latitude=28.2096,
        longitude=83.9856,
        population=518452,
        elevation_meters=822
    )
    
    kathmandu.save()
    pokhara.save()
    
    # Create categories
    categories_data = [
        {'name': 'Historical Sites', 'slug': 'historical-sites', 'description': 'Ancient monuments and historical landmarks', 'icon': '🏛️'},
        {'name': 'Natural Attractions', 'slug': 'natural-attractions', 'description': 'Mountains, lakes, and natural wonders', 'icon': '🏔️'},
        {'name': 'Religious Sites', 'slug': 'religious-sites', 'description': 'Temples, monasteries, and spiritual places', 'icon': '🕉️'},
        {'name': 'Adventure Sports', 'slug': 'adventure-sports', 'description': 'Trekking, climbing, and outdoor activities', 'icon': '🧗'},
    ]
    
    categories = []
    for cat_data in categories_data:
        category = PlaceCategory(**cat_data)
        category.save()
        categories.append(category)
    
    # Create tags
    tags_data = [
        {'name': 'UNESCO World Heritage', 'slug': 'unesco', 'color': '#2563eb'},
        {'name': 'Trekking', 'slug': 'trekking', 'color': '#059669'},
        {'name': 'Photography', 'slug': 'photography', 'color': '#dc2626'},
        {'name': 'Family Friendly', 'slug': 'family-friendly', 'color': '#7c3aed'},
    ]
    
    tags = []
    for tag_data in tags_data:
        tag = PlaceTag(**tag_data)
        tag.save()
        tags.append(tag)
    
    # Create sample places
    places_data = [
        {
            'name': 'Swayambhunath Temple',
            'slug': 'swayambhunath-temple',
            'short_description': 'The famous Monkey Temple with stunning city views',
            'full_description': 'Swayambhunath is an ancient religious architecture atop a hill in the Kathmandu Valley, west of Kathmandu city. It is also known as the Monkey Temple as there are holy monkeys living in the north-west parts of the temple.',
            'category_id': categories[2].id,  # Religious Sites
            'city_id': kathmandu.id,
            'state_id': bagmati.id,
            'country_id': nepal.id,
            'latitude': 27.7149,
            'longitude': 85.2903,
            'best_time_to_visit': 'October to March',
            'estimated_duration': '2-3 hours',
            'difficulty_level': 'Easy',
            'entry_fee': 200.00,
            'currency_code': 'NPR',
            'has_parking': True,
            'has_restrooms': True,
            'status': 'Published',
            'featured': True,
            'verified': True,
            'popularity_score': 95
        },
        {
            'name': 'Phewa Lake',
            'slug': 'phewa-lake',
            'short_description': 'Beautiful lake with mountain reflections in Pokhara',
            'full_description': 'Phewa Lake is a freshwater lake in Nepal located in the south of the Pokhara Valley that includes Pokhara city; parts of Sarangkot and Kaskikot. The lake is stream-fed but a dam regulates the water reserve, therefore, the lake is classified as semi-natural freshwater lake.',
            'category_id': categories[1].id,  # Natural Attractions  
            'city_id': pokhara.id,
            'state_id': gandaki.id,
            'country_id': nepal.id,
            'latitude': 28.2090,
            'longitude': 83.9595,
            'best_time_to_visit': 'September to November',
            'estimated_duration': 'Half day',
            'difficulty_level': 'Easy',
            'is_free': True,
            'has_parking': True,
            'has_restrooms': True,
            'has_restaurant': True,
            'status': 'Published',
            'featured': True,
            'verified': True,
            'popularity_score': 90
        },
        {
            'name': 'Durbar Square Kathmandu',
            'slug': 'durbar-square-kathmandu',
            'short_description': 'Historic royal palace complex in the heart of Kathmandu',
            'full_description': 'Kathmandu Durbar Square is one of three Durbar Squares in the Kathmandu Valley in Nepal, all of which are UNESCO World Heritage Sites. This square is surrounded by spectacular architecture and vividly showcases the skills of the Newar artists and craftsmen over several centuries.',
            'category_id': categories[0].id,  # Historical Sites
            'city_id': kathmandu.id, 
            'state_id': bagmati.id,
            'country_id': nepal.id,
            'latitude': 27.7044,
            'longitude': 85.3077,
            'best_time_to_visit': 'October to March',
            'estimated_duration': '3-4 hours',
            'difficulty_level': 'Easy',
            'entry_fee': 1000.00,
            'currency_code': 'NPR',
            'has_parking': False,
            'has_restrooms': True,
            'has_gift_shop': True,
            'status': 'Published',
            'featured': True,
            'verified': True,
            'popularity_score': 88
        }
    ]
    
    places = []
    for place_data in places_data:
        place = Place(**place_data)
        place.save()
        places.append(place)
    
    # Add tags to places
    places[0].tags.append(tags[0])  # UNESCO to Swayambhunath
    places[0].tags.append(tags[2])  # Photography to Swayambhunath
    
    places[1].tags.append(tags[1])  # Trekking to Phewa Lake
    places[1].tags.append(tags[2])  # Photography to Phewa Lake
    places[1].tags.append(tags[3])  # Family Friendly to Phewa Lake
    
    places[2].tags.append(tags[0])  # UNESCO to Durbar Square
    places[2].tags.append(tags[2])  # Photography to Durbar Square
    
    db.session.commit()
    
    # Create sample reviews
    reviews_data = [
        {
            'place_id': places[0].id,
            'user_name': 'Sarah Johnson',
            'rating': 5,
            'title': 'Amazing views of Kathmandu!',
            'review_text': 'The climb up is worth it for the incredible panoramic views of the Kathmandu Valley. The monkeys are playful but be careful with your belongings!',
            'status': 'Approved'
        },
        {
            'place_id': places[1].id,
            'user_name': 'Michael Chen',
            'rating': 4,
            'title': 'Peaceful and beautiful',
            'review_text': 'Great place to relax and enjoy the mountain views. Perfect for boating and watching the sunset.',
            'status': 'Approved'
        },
        {
            'place_id': places[2].id,
            'user_name': 'Priya Sharma',
            'rating': 5,
            'title': 'Rich history and culture',
            'review_text': 'A must-visit place to understand Nepal\'s rich history. The architecture is absolutely stunning!',
            'status': 'Approved'
        }
    ]
    
    for review_data in reviews_data:
        review = PlaceReview(**review_data)
        review.save()
    
    print("✅ Sample data created successfully!")
    print(f"Created:")
    print(f"  - 1 country (Nepal)")
    print(f"  - 3 states")
    print(f"  - 2 cities")
    print(f"  - 4 categories")
    print(f"  - 4 tags")
    print(f"  - 3 places")
    print(f"  - 3 reviews")

def main():
    """Main function to create sample data"""
    app = create_app()
    
    with app.app_context():
        try:
            # Check if data already exists
            if Country.query.filter_by(name='Nepal').first():
                print("⚠️  Sample data already exists. Skipping creation.")
                return
            
            create_sample_data()
            
        except Exception as e:
            print(f"❌ Error creating sample data: {e}")
            db.session.rollback()

if __name__ == "__main__":
    main()
