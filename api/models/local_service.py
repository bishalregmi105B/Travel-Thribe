from datetime import datetime
from database import db

class LocalService(db.Model):
    __tablename__ = 'local_services'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    provider_id = db.Column(db.Integer, db.ForeignKey('service_providers.id'), nullable=False)
    name = db.Column(db.String(255), nullable=False)
    slug = db.Column(db.String(255), unique=True, nullable=False)
    service_type = db.Column(db.Enum('Tour Package', 'Transportation', 'Equipment Rental', 'Food Service', 'Shopping', 'Photography', 'Cultural Experience', 'Adventure Activity'), nullable=False)
    category = db.Column(db.String(100))  # Sub-category
    description = db.Column(db.Text)
    short_description = db.Column(db.String(500))
    
    # Pricing
    base_price = db.Column(db.Numeric(10, 2))
    currency_code = db.Column(db.String(3), default='NPR')
    pricing_type = db.Column(db.Enum('Per Person', 'Per Group', 'Per Day', 'Per Hour', 'Fixed'), default='Per Person')
    price_range = db.Column(db.Enum('Budget', 'Mid-range', 'Premium'), default='Mid-range')
    
    # Service details
    duration_hours = db.Column(db.Integer)  # Duration in hours
    max_capacity = db.Column(db.Integer)  # Max people/items
    min_advance_booking = db.Column(db.Integer)  # Hours of advance booking required
    cancellation_policy = db.Column(db.Text)
    
    # Location and availability
    service_area = db.Column(db.JSON)  # Areas where service is available
    pickup_available = db.Column(db.Boolean, default=False)
    pickup_locations = db.Column(db.JSON)  # Array of pickup locations
    
    # Features and inclusions
    inclusions = db.Column(db.JSON)  # What's included in the service
    exclusions = db.Column(db.JSON)  # What's not included
    requirements = db.Column(db.JSON)  # Requirements for the service
    
    # Equipment (for rental services)
    equipment_type = db.Column(db.String(100))  # Trekking gear, photography, etc.
    equipment_condition = db.Column(db.Enum('New', 'Excellent', 'Good', 'Fair'), default='Good')
    brand = db.Column(db.String(100))
    
    # Availability
    available_days = db.Column(db.JSON)  # Days of week when available
    seasonal_availability = db.Column(db.JSON)  # Seasonal restrictions
    
    # Ratings and reviews
    average_rating = db.Column(db.Numeric(3, 2), default=0.00)
    total_reviews = db.Column(db.Integer, default=0)
    total_bookings = db.Column(db.Integer, default=0)
    
    # Status
    is_active = db.Column(db.Boolean, default=True)
    is_featured = db.Column(db.Boolean, default=False)
    verification_status = db.Column(db.Enum('Pending', 'Verified', 'Rejected'), default='Pending')
    
    # Contact
    contact_person = db.Column(db.String(100))
    phone = db.Column(db.String(20))
    email = db.Column(db.String(100))
    whatsapp = db.Column(db.String(20))
    
    # Safety and certifications
    safety_certifications = db.Column(db.JSON)  # Safety certificates
    insurance_covered = db.Column(db.Boolean, default=False)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    place_connections = db.relationship('ServicePlaceConnection', backref='service', lazy=True, cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<LocalService {self.name}>'
    
    def to_dict(self, include_relations=False):
        """Convert model to dictionary."""
        result = {}
        for column in self.__table__.columns:
            value = getattr(self, column.name)
            if isinstance(value, datetime):
                value = value.isoformat()
            result[column.name] = value
        
        # Convert decimal values
        result['base_price'] = float(result['base_price']) if result['base_price'] else None
        result['average_rating'] = float(result['average_rating']) if result['average_rating'] else 0.0
        
        if include_relations:
            result['provider_name'] = self.provider.business_name if self.provider else None
            result['connected_places_count'] = len(self.place_connections)
            if self.place_connections:
                result['connected_places'] = [
                    {
                        'place_id': conn.place_id,
                        'place_name': conn.place.name if conn.place else None,
                        'relevance': conn.relevance_score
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
        """Get service by slug."""
        return cls.query.filter_by(slug=slug).first()
    
    @classmethod
    def get_verified(cls, service_type=None, category=None, price_range=None):
        """Get verified services with filters."""
        query = cls.query.filter_by(verification_status='Verified', is_active=True)
        
        if service_type:
            query = query.filter_by(service_type=service_type)
        if category:
            query = query.filter_by(category=category)
        if price_range:
            query = query.filter_by(price_range=price_range)
        
        return query.order_by(cls.average_rating.desc()).all()
    
    @classmethod
    def get_for_place(cls, place_id, service_type=None):
        """Get services relevant to a specific place."""
        query = cls.query.join(ServicePlaceConnection).filter(
            ServicePlaceConnection.place_id == place_id,
            cls.verification_status == 'Verified',
            cls.is_active == True
        )
        
        if service_type:
            query = query.filter(cls.service_type == service_type)
        
        return query.order_by(ServicePlaceConnection.relevance_score.desc()).all()


class ServicePlaceConnection(db.Model):
    __tablename__ = 'service_place_connections'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    service_id = db.Column(db.Integer, db.ForeignKey('local_services.id'), nullable=False)
    place_id = db.Column(db.Integer, db.ForeignKey('places.id'), nullable=False)
    relevance_score = db.Column(db.Numeric(3, 2), default=5.0)  # 1-10 relevance
    connection_type = db.Column(db.Enum('Direct Service', 'Nearby Service', 'Related Activity', 'Transportation'), default='Related Activity')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    place = db.relationship('Place', backref='service_connections')
    
    def __repr__(self):
        return f'<ServicePlaceConnection {self.service_id}:{self.place_id}>'
    
    def to_dict(self):
        """Convert model to dictionary."""
        result = {}
        for column in self.__table__.columns:
            value = getattr(self, column.name)
            if isinstance(value, datetime):
                value = value.isoformat()
            result[column.name] = value
        
        result['relevance_score'] = float(result['relevance_score']) if result['relevance_score'] else 5.0
        return result
