from datetime import datetime
from database import db

class PlaceTag(db.Model):
    __tablename__ = 'place_tags'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(50), nullable=False, unique=True)
    slug = db.Column(db.String(50), nullable=False, unique=True)
    color = db.Column(db.String(7))  # Hex color code
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationship with places through association table
    places = db.relationship('Place', secondary='place_tag_relations', back_populates='tags')
    
    def __repr__(self):
        return f'<PlaceTag {self.name}>'
    
    def to_dict(self, include_relations=False):
        """Convert model to dictionary."""
        result = {}
        for column in self.__table__.columns:
            value = getattr(self, column.name)
            if isinstance(value, datetime):
                value = value.isoformat()
            result[column.name] = value
        
        if include_relations:
            result['places_count'] = len(self.places)
        return result
    
    def save(self):
        """Save the model to the database."""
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

class PlaceTagRelation(db.Model):
    __tablename__ = 'place_tag_relations'
    
    place_id = db.Column(db.Integer, db.ForeignKey('places.id'), primary_key=True)
    tag_id = db.Column(db.Integer, db.ForeignKey('place_tags.id'), primary_key=True)
    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())
    
    def __repr__(self):
        return f'<PlaceTagRelation place_id={self.place_id} tag_id={self.tag_id}>'
