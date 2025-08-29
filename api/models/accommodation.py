from datetime import datetime
from database import db

class Accommodation(db.Model):
    __tablename__ = 'accommodations'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    provider_id = db.Column(db.Integer, db.ForeignKey('service_providers.id'), nullable=False)
    name = db.Column(db.String(255), nullable=False)
    slug = db.Column(db.String(255), unique=True, nullable=False)
    accommodation_type = db.Column(db.Enum('Hotel', 'Guesthouse', 'Lodge', 'Resort', 'Homestay', 'Hostel', 'Camping'), nullable=False)
    description = db.Column(db.Text)
    short_description = db.Column(db.String(500))
    
    # Location details
    address = db.Column(db.Text)
    city_id = db.Column(db.Integer, db.ForeignKey('cities.id'))
    state_id = db.Column(db.Integer, db.ForeignKey('states.id'))
    country_id = db.Column(db.Integer, db.ForeignKey('countries.id'))
    latitude = db.Column(db.Numeric(10, 8))
    longitude = db.Column(db.Numeric(11, 8))
    
    # Pricing
    price_per_night = db.Column(db.Numeric(10, 2))
    currency_code = db.Column(db.String(3), default='NPR')
    price_range = db.Column(db.Enum('Budget', 'Mid-range', 'Luxury'), default='Mid-range')
    
    # Amenities
    total_rooms = db.Column(db.Integer)
    max_guests = db.Column(db.Integer)
    amenities = db.Column(db.JSON)  # Store as JSON array
    
    # Facilities
    has_wifi = db.Column(db.Boolean, default=False)
    has_parking = db.Column(db.Boolean, default=False)
    has_restaurant = db.Column(db.Boolean, default=False)
    has_room_service = db.Column(db.Boolean, default=False)
    has_laundry = db.Column(db.Boolean, default=False)
    has_ac = db.Column(db.Boolean, default=False)
    has_hot_water = db.Column(db.Boolean, default=False)
    pet_friendly = db.Column(db.Boolean, default=False)
    has_generator = db.Column(db.Boolean, default=False)
    
    # Ratings and reviews
    average_rating = db.Column(db.Numeric(3, 2), default=0.00)
    total_reviews = db.Column(db.Integer, default=0)
    total_bookings = db.Column(db.Integer, default=0)
    
    # Status
    is_active = db.Column(db.Boolean, default=True)
    is_featured = db.Column(db.Boolean, default=False)
    verification_status = db.Column(db.Enum('Pending', 'Verified', 'Rejected'), default='Pending')
    
    # Contact
    phone = db.Column(db.String(20))
    email = db.Column(db.String(100))
    website = db.Column(db.String(255))
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    place_connections = db.relationship('AccommodationPlaceConnection', backref='accommodation', lazy=True, cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<Accommodation {self.name}>'
    
    def to_dict(self, include_relations=False):
        """Convert model to dictionary."""
        result = {}
        for column in self.__table__.columns:
            value = getattr(self, column.name)
            if isinstance(value, datetime):
                value = value.isoformat()
            result[column.name] = value
        
        # Convert decimal values
        result['latitude'] = float(result['latitude']) if result['latitude'] else None
        result['longitude'] = float(result['longitude']) if result['longitude'] else None
        result['price_per_night'] = float(result['price_per_night']) if result['price_per_night'] else None
        result['average_rating'] = float(result['average_rating']) if result['average_rating'] else 0.0
        
        if include_relations:
            result['provider_name'] = self.provider.business_name if self.provider else None
            result['connected_places_count'] = len(self.place_connections)
            if self.place_connections:
                result['connected_places'] = [
                    {
                        'place_id': conn.place_id,
                        'place_name': conn.place.name if conn.place else None,
                        'distance_km': float(conn.distance_km) if conn.distance_km else None
                    }
                    for conn in self.place_connections[:3]  # First 3 connections
                ]
        
        return result
    
    def save(self):
        """Save the model to the database."""
        self.updated_at = datetime.utcnow()
        db.session.add(self)
        db.session.commit()
        return self
    
    def delete(self):
        """Delete the model from the database."""
        db.session.delete(self)
        db.session.commit()
    
    @classmethod
    def get_by_id(cls, id):
        """Get model by ID."""
        return cls.query.get(id)
    
    @classmethod
    def get_by_slug(cls, slug):
        """Get accommodation by slug."""
        return cls.query.filter_by(slug=slug).first()
    
    @classmethod
    def get_verified(cls, accommodation_type=None, city_id=None, price_range=None):
        """Get verified accommodations with filters."""
        query = cls.query.filter_by(verification_status='Verified', is_active=True)
        
        if accommodation_type:
            query = query.filter_by(accommodation_type=accommodation_type)
        if city_id:
            query = query.filter_by(city_id=city_id)
        if price_range:
            query = query.filter_by(price_range=price_range)
        
        return query.order_by(cls.average_rating.desc()).all()
    
    @classmethod
    def get_near_place(cls, place_id, max_distance_km=50):
        """Get accommodations near a specific place."""
        return cls.query.join(AccommodationPlaceConnection).filter(
            AccommodationPlaceConnection.place_id == place_id,
            AccommodationPlaceConnection.distance_km <= max_distance_km,
            cls.verification_status == 'Verified',
            cls.is_active == True
        ).order_by(AccommodationPlaceConnection.distance_km).all()


class AccommodationPlaceConnection(db.Model):
    __tablename__ = 'accommodation_place_connections'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    accommodation_id = db.Column(db.Integer, db.ForeignKey('accommodations.id'), nullable=False)
    place_id = db.Column(db.Integer, db.ForeignKey('places.id'), nullable=False)
    distance_km = db.Column(db.Numeric(6, 2))
    travel_time_minutes = db.Column(db.Integer)
    transportation_method = db.Column(db.String(50))  # Walking, Driving, Public Transport
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    place = db.relationship('Place', backref='accommodation_connections')
    
    def __repr__(self):
        return f'<AccommodationPlaceConnection {self.accommodation_id}:{self.place_id}>'
    
    def to_dict(self):
        """Convert model to dictionary."""
        result = {}
        for column in self.__table__.columns:
            value = getattr(self, column.name)
            if isinstance(value, datetime):
                value = value.isoformat()
            result[column.name] = value
        
        result['distance_km'] = float(result['distance_km']) if result['distance_km'] else None
        return result
