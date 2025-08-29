from database import db
from .base import BaseModel

class PlaceTip(BaseModel):
    __tablename__ = 'place_tips'
    
    place_id = db.Column(db.Integer, db.ForeignKey('places.id'), nullable=False)
    tip_type = db.Column(db.Enum('General', 'Transportation', 'Photography', 'Safety', 'Budget', 'Local Culture'), default='General')
    title = db.Column(db.String(200))
    content = db.Column(db.Text, nullable=False)
    author = db.Column(db.String(100))
    is_verified = db.Column(db.Boolean, default=False)
    helpful_votes = db.Column(db.Integer, default=0)
    
    def __repr__(self):
        return f'<PlaceTip {self.title or self.tip_type}>'
    
    @classmethod
    def get_for_place(cls, place_id, tip_type=None, limit=None):
        """Get tips for a place, optionally filtered by type."""
        query = cls.query.filter_by(place_id=place_id)
        
        if tip_type:
            query = query.filter_by(tip_type=tip_type)
        
        query = query.order_by(cls.helpful_votes.desc(), cls.created_at.desc())
        
        if limit:
            query = query.limit(limit)
        
        return query.all()
    
    @classmethod
    def get_verified(cls, place_id=None):
        """Get verified tips."""
        query = cls.query.filter_by(is_verified=True)
        
        if place_id:
            query = query.filter_by(place_id=place_id)
        
        return query.order_by(cls.helpful_votes.desc()).all()
