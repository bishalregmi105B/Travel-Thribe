from database import db
from .base import BaseModel

class PlaceCategory(BaseModel):
    __tablename__ = 'place_categories'
    
    name = db.Column(db.String(100), nullable=False, unique=True)
    slug = db.Column(db.String(100), nullable=False, unique=True)
    description = db.Column(db.Text)
    icon = db.Column(db.String(50))
    parent_id = db.Column(db.Integer, db.ForeignKey('place_categories.id'))
    sort_order = db.Column(db.Integer, default=0)
    is_active = db.Column(db.Boolean, default=True)
    
    # Relationship with places
    places = db.relationship('Place', backref='category', lazy=True)
    
    def __repr__(self):
        return f'<PlaceCategory {self.name}>'
    
    def to_dict(self, include_relations=False):
        data = super().to_dict()
        if include_relations:
            data['parent_name'] = self.parent.name if hasattr(self, 'parent') and self.parent else None
            data['children_count'] = len(self.children) if hasattr(self, 'children') else 0
            data['places_count'] = len(self.places)
            if hasattr(self, 'children') and self.children:
                data['children'] = [child.to_dict() for child in self.children]
        return data
    
    @classmethod
    def get_active(cls):
        """Get all active categories."""
        return cls.query.filter_by(is_active=True).order_by(cls.sort_order, cls.name).all()
    
    @classmethod
    def get_root_categories(cls):
        """Get root categories (no parent)."""
        return cls.query.filter_by(parent_id=None, is_active=True).order_by(cls.sort_order, cls.name).all()

# Add self-referential relationships after class definition
PlaceCategory.children = db.relationship('PlaceCategory', 
                                        foreign_keys=[PlaceCategory.parent_id],
                                        backref=db.backref('parent', remote_side=[PlaceCategory.id]))
