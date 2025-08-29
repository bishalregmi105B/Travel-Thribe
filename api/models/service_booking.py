from datetime import datetime, date
from database import db

class ServiceBooking(db.Model):
    __tablename__ = 'service_bookings'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    booking_number = db.Column(db.String(20), unique=True, nullable=False)
    
    # Service details
    service_type = db.Column(db.Enum('Accommodation', 'Local Service', 'Guide Service'), nullable=False)
    service_id = db.Column(db.Integer, nullable=False)  # ID of the booked service
    provider_id = db.Column(db.Integer, db.ForeignKey('service_providers.id'), nullable=False)
    
    # Customer details
    customer_name = db.Column(db.String(100), nullable=False)
    customer_email = db.Column(db.String(100), nullable=False)
    customer_phone = db.Column(db.String(20))
    customer_country = db.Column(db.String(100))
    group_size = db.Column(db.Integer, default=1)
    special_requests = db.Column(db.Text)
    
    # Booking dates
    check_in_date = db.Column(db.Date, nullable=False)
    check_out_date = db.Column(db.Date)
    booking_duration_days = db.Column(db.Integer, default=1)
    
    # Pricing
    base_price = db.Column(db.Numeric(10, 2), nullable=False)
    additional_charges = db.Column(db.Numeric(10, 2), default=0.00)
    discount_amount = db.Column(db.Numeric(10, 2), default=0.00)
    total_amount = db.Column(db.Numeric(10, 2), nullable=False)
    currency_code = db.Column(db.String(3), default='NPR')
    
    # Payment details
    payment_status = db.Column(db.Enum('Pending', 'Partial', 'Paid', 'Refunded', 'Failed'), default='Pending')
    payment_method = db.Column(db.String(50))
    advance_paid = db.Column(db.Numeric(10, 2), default=0.00)
    balance_due = db.Column(db.Numeric(10, 2), default=0.00)
    payment_reference = db.Column(db.String(100))
    
    # Status tracking
    booking_status = db.Column(db.Enum('Confirmed', 'Pending', 'Cancelled', 'Completed', 'No Show'), default='Pending')
    confirmation_code = db.Column(db.String(20))
    
    # Communication
    customer_notes = db.Column(db.Text)
    provider_notes = db.Column(db.Text)
    internal_notes = db.Column(db.Text)
    
    # Timestamps
    booking_date = db.Column(db.DateTime, default=datetime.utcnow)
    confirmed_at = db.Column(db.DateTime)
    cancelled_at = db.Column(db.DateTime)
    completed_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    provider = db.relationship('ServiceProvider', backref='bookings')
    
    def __repr__(self):
        return f'<ServiceBooking {self.booking_number}>'
    
    def to_dict(self, include_relations=False):
        """Convert model to dictionary."""
        result = {}
        for column in self.__table__.columns:
            value = getattr(self, column.name)
            if isinstance(value, datetime):
                value = value.isoformat()
            elif isinstance(value, date):
                value = value.isoformat()
            result[column.name] = value
        
        # Convert decimal values
        result['base_price'] = float(result['base_price']) if result['base_price'] else 0.0
        result['additional_charges'] = float(result['additional_charges']) if result['additional_charges'] else 0.0
        result['discount_amount'] = float(result['discount_amount']) if result['discount_amount'] else 0.0
        result['total_amount'] = float(result['total_amount']) if result['total_amount'] else 0.0
        result['advance_paid'] = float(result['advance_paid']) if result['advance_paid'] else 0.0
        result['balance_due'] = float(result['balance_due']) if result['balance_due'] else 0.0
        
        if include_relations:
            result['provider_name'] = self.provider.business_name if self.provider else None
            result['provider_phone'] = self.provider.phone if self.provider else None
            result['provider_email'] = self.provider.email if self.provider else None
        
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
    
    def generate_booking_number(self):
        """Generate unique booking number."""
        import random
        import string
        
        # Format: SB + YYYYMMDD + 4 random chars
        date_str = datetime.now().strftime('%Y%m%d')
        random_chars = ''.join(random.choices(string.ascii_uppercase + string.digits, k=4))
        self.booking_number = f'SB{date_str}{random_chars}'
        return self.booking_number
    
    def confirm_booking(self):
        """Confirm the booking."""
        self.booking_status = 'Confirmed'
        self.confirmed_at = datetime.utcnow()
        # Generate confirmation code
        import random
        import string
        self.confirmation_code = ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))
        self.save()
    
    def cancel_booking(self, reason=None):
        """Cancel the booking."""
        self.booking_status = 'Cancelled'
        self.cancelled_at = datetime.utcnow()
        if reason:
            self.internal_notes = f"Cancelled: {reason}"
        self.save()
    
    def complete_booking(self):
        """Mark booking as completed."""
        self.booking_status = 'Completed'
        self.completed_at = datetime.utcnow()
        self.save()
    
    @classmethod
    def get_by_id(cls, id):
        """Get model by ID."""
        return cls.query.get(id)
    
    @classmethod
    def get_by_booking_number(cls, booking_number):
        """Get booking by booking number."""
        return cls.query.filter_by(booking_number=booking_number).first()
    
    @classmethod
    def get_by_provider(cls, provider_id, status=None):
        """Get bookings for a provider."""
        query = cls.query.filter_by(provider_id=provider_id)
        
        if status:
            query = query.filter_by(booking_status=status)
        
        return query.order_by(cls.check_in_date.desc()).all()
    
    @classmethod
    def get_upcoming(cls, provider_id=None):
        """Get upcoming bookings."""
        query = cls.query.filter(
            cls.check_in_date >= date.today(),
            cls.booking_status.in_(['Confirmed', 'Pending'])
        )
        
        if provider_id:
            query = query.filter_by(provider_id=provider_id)
        
        return query.order_by(cls.check_in_date).all()
    
    @classmethod
    def get_by_date_range(cls, start_date, end_date, provider_id=None):
        """Get bookings within date range."""
        query = cls.query.filter(
            cls.check_in_date >= start_date,
            cls.check_in_date <= end_date
        )
        
        if provider_id:
            query = query.filter_by(provider_id=provider_id)
        
        return query.order_by(cls.check_in_date).all()
