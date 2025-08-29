from database import db
from .base import BaseModel
from datetime import date

class PlaceReview(BaseModel):
    __tablename__ = 'place_reviews'
    
    place_id = db.Column(db.Integer, db.ForeignKey('places.id'), nullable=False)
    user_name = db.Column(db.String(100))
    user_email = db.Column(db.String(100))
    rating = db.Column(db.SmallInteger, nullable=False)  # 1-5 stars
    title = db.Column(db.String(200))
    review_text = db.Column(db.Text)
    visit_date = db.Column(db.Date)
    helpful_votes = db.Column(db.Integer, default=0)
    status = db.Column(db.Enum('Pending', 'Approved', 'Rejected'), default='Pending')
    ip_address = db.Column(db.String(45))
    user_agent = db.Column(db.Text)
    
    def __repr__(self):
        return f'<PlaceReview {self.place_id}:{self.rating}>'
    
    def to_dict(self):
        data = super().to_dict()
        data['visit_date'] = data['visit_date'].isoformat() if data['visit_date'] else None
        return data
    
    @classmethod
    def get_approved_for_place(cls, place_id, limit=None):
        """Get approved reviews for a place."""
        query = cls.query.filter_by(place_id=place_id, status='Approved').order_by(cls.created_at.desc())
        if limit:
            query = query.limit(limit)
        return query.all()
    
    @classmethod
    def get_average_rating_for_place(cls, place_id):
        """Get average rating for a place."""
        result = cls.query.with_entities(db.func.avg(cls.rating)).filter_by(
            place_id=place_id, status='Approved'
        ).scalar()
        return float(result) if result else 0
    
    @classmethod
    def get_rating_distribution(cls, place_id):
        """Get rating distribution for a place."""
        distribution = {}
        for rating in range(1, 6):
            count = cls.query.filter_by(
                place_id=place_id, 
                rating=rating, 
                status='Approved'
            ).count()
            distribution[rating] = count
        return distribution
