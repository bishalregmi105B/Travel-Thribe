from database import db
from .base import BaseModel
from sqlalchemy.dialects.mysql import JSON
from datetime import datetime

class Place(BaseModel):
    __tablename__ = 'places'
    
    # Basic information
    name = db.Column(db.String(255), nullable=False)
    slug = db.Column(db.String(255), nullable=False, unique=True)
    short_description = db.Column(db.Text)
    full_description = db.Column(db.Text)
    
    # Category and location
    category_id = db.Column(db.Integer, db.ForeignKey('place_categories.id'))
    city_id = db.Column(db.Integer, db.ForeignKey('cities.id'))
    state_id = db.Column(db.Integer, db.ForeignKey('states.id'))
    country_id = db.Column(db.Integer, db.ForeignKey('countries.id'), nullable=False)
    
    # Location details
    address = db.Column(db.Text)
    latitude = db.Column(db.Numeric(10, 8))
    longitude = db.Column(db.Numeric(11, 8))
    altitude_meters = db.Column(db.Integer)
    
    # Contact information
    phone = db.Column(db.String(20))
    email = db.Column(db.String(100))
    website = db.Column(db.String(255))
    
    # Operational details
    opening_hours = db.Column(JSON)
    best_time_to_visit = db.Column(db.String(100))
    estimated_duration = db.Column(db.String(50))
    difficulty_level = db.Column(db.Enum('Easy', 'Moderate', 'Challenging', 'Expert'), default='Easy')
    
    # Pricing
    entry_fee = db.Column(db.Numeric(10, 2))
    currency_code = db.Column(db.String(3), default='USD')
    is_free = db.Column(db.Boolean, default=False)
    
    # Image URL
    image_url = db.Column(db.String(500))
    
    # Ratings and popularity
    average_rating = db.Column(db.Numeric(3, 2), default=0)
    total_reviews = db.Column(db.Integer, default=0)
    popularity_score = db.Column(db.Integer, default=0)
    view_count = db.Column(db.Integer, default=0)
    
    # Features and amenities
    has_parking = db.Column(db.Boolean, default=False)
    has_restrooms = db.Column(db.Boolean, default=False)
    has_restaurant = db.Column(db.Boolean, default=False)
    has_gift_shop = db.Column(db.Boolean, default=False)
    is_wheelchair_accessible = db.Column(db.Boolean, default=False)
    allows_pets = db.Column(db.Boolean, default=False)
    has_wifi = db.Column(db.Boolean, default=False)
    has_guided_tours = db.Column(db.Boolean, default=False)
    
    # Status and metadata
    status = db.Column(db.Enum('Draft', 'Published', 'Archived'), default='Draft')
    featured = db.Column(db.Boolean, default=False)
    verified = db.Column(db.Boolean, default=False)
    created_by = db.Column(db.Integer)
    approved_by = db.Column(db.Integer)
    approved_at = db.Column(db.DateTime)
    
    # Relationships
    images = db.relationship('PlaceImage', backref='place', lazy=True, cascade='all, delete-orphan')
    reviews = db.relationship('PlaceReview', backref='place', lazy=True, cascade='all, delete-orphan')
    weather_data = db.relationship('PlaceWeather', backref='place', lazy=True, cascade='all, delete-orphan')
    events = db.relationship('PlaceEvent', backref='place', lazy=True, cascade='all, delete-orphan')
    tips = db.relationship('PlaceTip', backref='place', lazy=True, cascade='all, delete-orphan')
    nearby_places = db.relationship('PlaceNearby', 
                                  foreign_keys='PlaceNearby.place_id',
                                  backref='place', lazy=True, cascade='all, delete-orphan')
    seo = db.relationship('PlaceSEO', backref='place', uselist=False, cascade='all, delete-orphan')
    
    # Tag relationships through association table
    tags = db.relationship('PlaceTag', secondary='place_tag_relations', back_populates='places')
    
    def __repr__(self):
        return f'<Place {self.name}>'
    
    def to_dict(self, include_relations=False):
        data = super().to_dict()
        
        # Convert Decimal to float for JSON serialization
        data['latitude'] = float(data['latitude']) if data['latitude'] else None
        data['longitude'] = float(data['longitude']) if data['longitude'] else None
        data['entry_fee'] = float(data['entry_fee']) if data['entry_fee'] else None
        data['average_rating'] = float(data['average_rating']) if data['average_rating'] else 0
        
        # Include image_url in basic data
        data['image_url'] = self.image_url
        
        if include_relations:
            data['category_name'] = self.category.name if self.category else None
            data['city_name'] = self.city.name if self.city else None
            data['state_name'] = self.state.name if self.state else None
            data['country_name'] = self.country.name if self.country else None
            data['images_count'] = len(self.images)
            data['reviews_count'] = len(self.reviews)
            data['events_count'] = len(self.events)
            data['tips_count'] = len(self.tips)
            
            # Include primary image
            primary_image = next((img for img in self.images if img.is_primary), None)
            data['primary_image'] = primary_image.to_dict() if primary_image else None
            
            # Include tags
            data['tags'] = [tag.to_dict() for tag in self.tags]
        
        return data
    
    def get_amenities(self):
        """Get list of available amenities."""
        amenities = []
        if self.has_parking:
            amenities.append('Parking')
        if self.has_restrooms:
            amenities.append('Restrooms')
        if self.has_restaurant:
            amenities.append('Restaurant')
        if self.has_gift_shop:
            amenities.append('Gift Shop')
        if self.is_wheelchair_accessible:
            amenities.append('Wheelchair Accessible')
        if self.allows_pets:
            amenities.append('Pet Friendly')
        if self.has_wifi:
            amenities.append('WiFi')
        if self.has_guided_tours:
            amenities.append('Guided Tours')
        return amenities
    
    def increment_view_count(self):
        """Increment the view count for this place."""
        self.view_count += 1
        db.session.commit()
    
    @classmethod
    def get_published(cls):
        """Get all published places."""
        return cls.query.filter_by(status='Published')
    
    @classmethod
    def get_featured(cls, limit=None):
        """Get featured places."""
        query = cls.query.filter_by(status='Published', featured=True).order_by(cls.popularity_score.desc())
        if limit:
            query = query.limit(limit)
        return query.all()
    
    @classmethod
    def get_popular(cls, limit=None):
        """Get popular places."""
        query = cls.query.filter_by(status='Published').order_by(cls.popularity_score.desc())
        if limit:
            query = query.limit(limit)
        return query.all()
    
    @classmethod
    def get_by_category(cls, category_id):
        """Get places by category."""
        return cls.query.filter_by(category_id=category_id, status='Published')
    
    @classmethod
    def get_by_location(cls, city_id=None, state_id=None, country_id=None):
        """Get places by location."""
        query = cls.query.filter_by(status='Published')
        if city_id:
            query = query.filter_by(city_id=city_id)
        elif state_id:
            query = query.filter_by(state_id=state_id)
        elif country_id:
            query = query.filter_by(country_id=country_id)
        return query
    
    @classmethod
    def search(cls, query, category_id=None, country_id=None):
        """Search places by name and description."""
        search_query = cls.query.filter_by(status='Published')
        
        if query:
            search_query = search_query.filter(
                db.or_(
                    cls.name.contains(query),
                    cls.short_description.contains(query),
                    cls.full_description.contains(query)
                )
            )
        
        if category_id:
            search_query = search_query.filter_by(category_id=category_id)
        
        if country_id:
            search_query = search_query.filter_by(country_id=country_id)
        
        return search_query.order_by(cls.popularity_score.desc())
