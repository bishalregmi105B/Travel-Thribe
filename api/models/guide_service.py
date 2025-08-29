from datetime import datetime
from database import db

class GuideService(db.Model):
    __tablename__ = 'guide_services'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    provider_id = db.Column(db.Integer, db.ForeignKey('service_providers.id'), nullable=False)
    guide_name = db.Column(db.String(100), nullable=False)
    slug = db.Column(db.String(255), unique=True, nullable=False)
    guide_type = db.Column(db.Enum('Trekking Guide', 'Cultural Guide', 'Wildlife Guide', 'Mountain Guide', 'City Guide', 'Adventure Guide', 'Photography Guide'), nullable=False)
    
    # Personal details
    age = db.Column(db.Integer)
    gender = db.Column(db.Enum('Male', 'Female', 'Other'), nullable=False)
    photo_url = db.Column(db.String(255))
    bio = db.Column(db.Text)
    experience_years = db.Column(db.Integer)
    
    # Languages spoken
    languages = db.Column(db.JSON)  # Array of languages with proficiency levels
    
    # Specializations and expertise
    specializations = db.Column(db.JSON)  # Array of specialization areas
    expertise_areas = db.Column(db.JSON)  # Specific places/activities they know well
    
    # Certifications and qualifications
    certifications = db.Column(db.JSON)  # Array of certifications
    license_number = db.Column(db.String(100))
    first_aid_certified = db.Column(db.Boolean, default=False)
    
    # Pricing
    daily_rate = db.Column(db.Numeric(8, 2))
    hourly_rate = db.Column(db.Numeric(6, 2))
    currency_code = db.Column(db.String(3), default='NPR')
    pricing_notes = db.Column(db.Text)
    
    # Availability
    available_days = db.Column(db.JSON)  # Days of week available
    seasonal_availability = db.Column(db.JSON)  # Seasonal restrictions
    advance_booking_required = db.Column(db.Integer, default=24)  # Hours
    
    # Service details
    max_group_size = db.Column(db.Integer, default=10)
    equipment_provided = db.Column(db.JSON)  # Equipment they provide
    transportation_provided = db.Column(db.Boolean, default=False)
    accommodation_arranged = db.Column(db.Boolean, default=False)
    meal_arrangement = db.Column(db.Boolean, default=False)
    
    # Location and service areas
    base_location = db.Column(db.String(100))
    service_areas = db.Column(db.JSON)  # Areas where they provide services
    
    # Emergency preparedness
    emergency_training = db.Column(db.Boolean, default=False)
    rescue_experience = db.Column(db.Boolean, default=False)
    insurance_coverage = db.Column(db.Boolean, default=False)
    
    # Ratings and reviews
    average_rating = db.Column(db.Numeric(3, 2), default=0.00)
    total_reviews = db.Column(db.Integer, default=0)
    total_trips = db.Column(db.Integer, default=0)
    success_rate = db.Column(db.Numeric(5, 2), default=100.00)  # Trip success rate %
    
    # Status
    is_active = db.Column(db.Boolean, default=True)
    is_featured = db.Column(db.Boolean, default=False)
    verification_status = db.Column(db.Enum('Pending', 'Verified', 'Rejected'), default='Pending')
    availability_status = db.Column(db.Enum('Available', 'Busy', 'On Trip', 'Unavailable'), default='Available')
    
    # Contact
    phone = db.Column(db.String(20))
    email = db.Column(db.String(100))
    whatsapp = db.Column(db.String(20))
    social_media = db.Column(db.JSON)
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    place_expertise = db.relationship('GuidePlaceExpertise', backref='guide', lazy=True, cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<GuideService {self.guide_name}>'
    
    def to_dict(self, include_relations=False):
        """Convert model to dictionary."""
        result = {}
        for column in self.__table__.columns:
            value = getattr(self, column.name)
            if isinstance(value, datetime):
                value = value.isoformat()
            result[column.name] = value
        
        # Convert decimal values
        result['daily_rate'] = float(result['daily_rate']) if result['daily_rate'] else None
        result['hourly_rate'] = float(result['hourly_rate']) if result['hourly_rate'] else None
        result['average_rating'] = float(result['average_rating']) if result['average_rating'] else 0.0
        result['success_rate'] = float(result['success_rate']) if result['success_rate'] else 100.0
        
        if include_relations:
            result['provider_name'] = self.provider.business_name if self.provider else None
            result['expertise_places_count'] = len(self.place_expertise)
            if self.place_expertise:
                result['expertise_places'] = [
                    {
                        'place_id': exp.place_id,
                        'place_name': exp.place.name if exp.place else None,
                        'expertise_level': exp.expertise_level,
                        'times_guided': exp.times_guided
                    }
                    for exp in self.place_expertise[:5]  # Top 5 expertise areas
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
        """Get guide by slug."""
        return cls.query.filter_by(slug=slug).first()
    
    @classmethod
    def get_verified(cls, guide_type=None, base_location=None):
        """Get verified guides with filters."""
        query = cls.query.filter_by(verification_status='Verified', is_active=True)
        
        if guide_type:
            query = query.filter_by(guide_type=guide_type)
        if base_location:
            query = query.filter_by(base_location=base_location)
        
        return query.order_by(cls.average_rating.desc()).all()
    
    @classmethod
    def get_for_place(cls, place_id, guide_type=None):
        """Get guides with expertise in a specific place."""
        query = cls.query.join(GuidePlaceExpertise).filter(
            GuidePlaceExpertise.place_id == place_id,
            cls.verification_status == 'Verified',
            cls.is_active == True,
            cls.availability_status.in_(['Available', 'Busy'])
        )
        
        if guide_type:
            query = query.filter(cls.guide_type == guide_type)
        
        return query.order_by(GuidePlaceExpertise.expertise_level.desc()).all()
    
    @classmethod
    def get_available(cls, guide_type=None):
        """Get currently available guides."""
        query = cls.query.filter_by(
            verification_status='Verified',
            is_active=True,
            availability_status='Available'
        )
        
        if guide_type:
            query = query.filter_by(guide_type=guide_type)
        
        return query.order_by(cls.average_rating.desc()).all()


class GuidePlaceExpertise(db.Model):
    __tablename__ = 'guide_place_expertise'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    guide_id = db.Column(db.Integer, db.ForeignKey('guide_services.id'), nullable=False)
    place_id = db.Column(db.Integer, db.ForeignKey('places.id'), nullable=False)
    expertise_level = db.Column(db.Enum('Beginner', 'Intermediate', 'Expert', 'Master'), default='Intermediate')
    times_guided = db.Column(db.Integer, default=0)
    last_guided = db.Column(db.Date)
    notes = db.Column(db.Text)  # Special knowledge about this place
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationships
    place = db.relationship('Place', backref='guide_expertise')
    
    def __repr__(self):
        return f'<GuidePlaceExpertise {self.guide_id}:{self.place_id}>'
    
    def to_dict(self):
        """Convert model to dictionary."""
        result = {}
        for column in self.__table__.columns:
            value = getattr(self, column.name)
            if isinstance(value, datetime):
                value = value.isoformat()
            elif hasattr(value, 'isoformat'):  # Handle date objects
                value = value.isoformat()
            result[column.name] = value
        
        return result
