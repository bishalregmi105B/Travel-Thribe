from database import db
from .base import BaseModel
from datetime import date, time

class PlaceEvent(BaseModel):
    __tablename__ = 'place_events'
    
    place_id = db.Column(db.Integer, db.ForeignKey('places.id'), nullable=False)
    name = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text)
    event_type = db.Column(db.String(50))  # Festival, Concert, Exhibition, etc.
    start_date = db.Column(db.Date, nullable=False)
    end_date = db.Column(db.Date)
    start_time = db.Column(db.Time)
    end_time = db.Column(db.Time)
    ticket_price = db.Column(db.Numeric(10, 2))
    currency_code = db.Column(db.String(3), default='USD')
    contact_info = db.Column(db.Text)
    is_recurring = db.Column(db.Boolean, default=False)
    recurrence_pattern = db.Column(db.String(100))  # Weekly, Monthly, Yearly, etc.
    status = db.Column(db.Enum('Upcoming', 'Ongoing', 'Completed', 'Cancelled'), default='Upcoming')
    
    def __repr__(self):
        return f'<PlaceEvent {self.name}>'
    
    def to_dict(self):
        data = super().to_dict()
        data['start_date'] = data['start_date'].isoformat() if data['start_date'] else None
        data['end_date'] = data['end_date'].isoformat() if data['end_date'] else None
        data['start_time'] = data['start_time'].isoformat() if data['start_time'] else None
        data['end_time'] = data['end_time'].isoformat() if data['end_time'] else None
        data['ticket_price'] = float(data['ticket_price']) if data['ticket_price'] else None
        return data
    
    @classmethod
    def get_upcoming_for_place(cls, place_id, limit=None):
        """Get upcoming events for a place."""
        query = cls.query.filter_by(
            place_id=place_id, 
            status='Upcoming'
        ).filter(
            cls.start_date >= date.today()
        ).order_by(cls.start_date)
        
        if limit:
            query = query.limit(limit)
        return query.all()
    
    @classmethod
    def get_by_date_range(cls, start_date, end_date, place_id=None):
        """Get events within a date range."""
        query = cls.query.filter(
            cls.start_date >= start_date,
            cls.start_date <= end_date
        )
        
        if place_id:
            query = query.filter_by(place_id=place_id)
        
        return query.order_by(cls.start_date).all()
