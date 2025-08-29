from datetime import datetime
from database import db

class PlaceImage(db.Model):
    __tablename__ = 'place_images'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    place_id = db.Column(db.Integer, db.ForeignKey('places.id'), nullable=False)
    filename = db.Column(db.String(255), nullable=False)
    original_filename = db.Column(db.String(255))
    alt_text = db.Column(db.String(255))
    caption = db.Column(db.Text)
    image_type = db.Column(db.Enum('Main', 'Gallery', 'Thumbnail', 'Map'), default='Gallery')
    file_size = db.Column(db.Integer)
    width = db.Column(db.Integer)
    height = db.Column(db.Integer)
    sort_order = db.Column(db.Integer, default=0)
    is_primary = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __repr__(self):
        return f'<PlaceImage {self.filename}>'
    
    def get_url(self):
        """Get the full URL for the image."""
        # Check if filename is already a full URL (starts with http:// or https://)
        if self.filename.startswith(('http://', 'https://')):
            return self.filename
        # For local files, prepend the upload path
        return f'/uploads/images/{self.filename}'
    
    def to_dict(self):
        """Convert model to dictionary."""
        result = {}
        for column in self.__table__.columns:
            value = getattr(self, column.name)
            if isinstance(value, datetime):
                value = value.isoformat()
            result[column.name] = value
        result['url'] = self.get_url()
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
