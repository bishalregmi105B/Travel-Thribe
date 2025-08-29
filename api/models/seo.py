from database import db
from sqlalchemy.dialects.mysql import JSON

class PlaceSEO(db.Model):
    __tablename__ = 'place_seo'
    
    place_id = db.Column(db.Integer, db.ForeignKey('places.id'), primary_key=True)
    meta_title = db.Column(db.String(255))
    meta_description = db.Column(db.String(500))
    meta_keywords = db.Column(db.String(500))
    og_title = db.Column(db.String(255))
    og_description = db.Column(db.String(500))
    og_image = db.Column(db.String(255))
    canonical_url = db.Column(db.String(255))
    schema_markup = db.Column(JSON)
    updated_at = db.Column(db.DateTime, default=db.func.current_timestamp(), onupdate=db.func.current_timestamp())
    
    def __repr__(self):
        return f'<PlaceSEO {self.place_id}>'
    
    def to_dict(self):
        return {
            'place_id': self.place_id,
            'meta_title': self.meta_title,
            'meta_description': self.meta_description,
            'meta_keywords': self.meta_keywords,
            'og_title': self.og_title,
            'og_description': self.og_description,
            'og_image': self.og_image,
            'canonical_url': self.canonical_url,
            'schema_markup': self.schema_markup,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }
