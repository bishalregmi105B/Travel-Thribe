from datetime import datetime
from database import db
from werkzeug.security import generate_password_hash, check_password_hash

class ServiceProvider(db.Model):
    __tablename__ = 'service_providers'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    business_name = db.Column(db.String(255), nullable=False)
    owner_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(100), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(20))
    business_type = db.Column(db.Enum('Accommodation', 'Local Service', 'Guide Service', 'Restaurant', 'Transportation', 'Equipment Rental'), nullable=False)
    license_number = db.Column(db.String(100))
    description = db.Column(db.Text)
    address = db.Column(db.Text)
    city_id = db.Column(db.Integer, db.ForeignKey('cities.id'))
    state_id = db.Column(db.Integer, db.ForeignKey('states.id'))
    country_id = db.Column(db.Integer, db.ForeignKey('countries.id'))
    latitude = db.Column(db.Numeric(10, 8))
    longitude = db.Column(db.Numeric(11, 8))
    website = db.Column(db.String(255))
    social_media = db.Column(db.JSON)  # Store social media links
    verification_status = db.Column(db.Enum('Pending', 'Verified', 'Rejected'), default='Pending')
    is_active = db.Column(db.Boolean, default=True)
    average_rating = db.Column(db.Numeric(3, 2), default=0.00)
    total_reviews = db.Column(db.Integer, default=0)
    total_bookings = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    accommodations = db.relationship('Accommodation', backref='provider', lazy=True, cascade='all, delete-orphan')
    services = db.relationship('LocalService', backref='provider', lazy=True, cascade='all, delete-orphan')
    guides = db.relationship('GuideService', backref='provider', lazy=True, cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<ServiceProvider {self.business_name}>'
    
    def set_password(self, password):
        """Set password hash."""
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        """Check if provided password matches hash."""
        return check_password_hash(self.password_hash, password)
    
    def to_dict(self, include_relations=False):
        """Convert model to dictionary."""
        result = {}
        for column in self.__table__.columns:
            value = getattr(self, column.name)
            if isinstance(value, datetime):
                value = value.isoformat()
            elif column.name == 'password_hash':
                continue  # Never include password hash in output
            result[column.name] = value
        
        # Convert decimal values
        result['latitude'] = float(result['latitude']) if result['latitude'] else None
        result['longitude'] = float(result['longitude']) if result['longitude'] else None
        result['average_rating'] = float(result['average_rating']) if result['average_rating'] else 0.0
        
        if include_relations:
            result['accommodations_count'] = len(self.accommodations)
            result['services_count'] = len(self.services)
            result['guides_count'] = len(self.guides)
        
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
    def get_by_email(cls, email):
        """Get provider by email."""
        return cls.query.filter_by(email=email).first()
    
    @classmethod
    def get_verified(cls, business_type=None, city_id=None):
        """Get verified service providers."""
        query = cls.query.filter_by(verification_status='Verified', is_active=True)
        
        if business_type:
            query = query.filter_by(business_type=business_type)
        if city_id:
            query = query.filter_by(city_id=city_id)
        
        return query.order_by(cls.average_rating.desc()).all()
