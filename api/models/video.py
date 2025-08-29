from database import db
from datetime import datetime

class PlaceVideo(db.Model):
    __tablename__ = 'place_videos'
    
    id = db.Column(db.Integer, primary_key=True)
    place_id = db.Column(db.Integer, db.ForeignKey('places.id'), nullable=False)
    video_title = db.Column(db.String(255), nullable=False)
    video_url = db.Column(db.String(500), nullable=False)
    video_type = db.Column(db.Enum('Documentary','Tour','Adventure','Wildlife','Cultural','Spiritual','Nature'), default='Tour')
    duration_seconds = db.Column(db.Integer)
    description = db.Column(db.Text)
    thumbnail_url = db.Column(db.String(500))
    is_featured = db.Column(db.Boolean, default=False)
    view_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relationship
    place = db.relationship('Place', backref='videos')
    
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
    
    def to_dict(self, include_place=False):
        """Convert to dictionary."""
        data = {
            'id': self.id,
            'place_id': self.place_id,
            'video_title': self.video_title,
            'video_url': self.video_url,
            'video_type': self.video_type,
            'duration_seconds': self.duration_seconds,
            'description': self.description,
            'thumbnail_url': self.thumbnail_url,
            'is_featured': self.is_featured,
            'view_count': self.view_count,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
        
        if include_place and self.place:
            data['place'] = self.place.to_dict(include_relations=False)
            
        return data
    
    @classmethod
    def get_for_place(cls, place_id, limit=None, featured_only=False):
        """Get videos for a specific place."""
        query = cls.query.filter_by(place_id=place_id)
        
        if featured_only:
            query = query.filter_by(is_featured=True)
            
        query = query.order_by(cls.is_featured.desc(), cls.created_at.desc())
        
        if limit:
            query = query.limit(limit)
            
        return query.all()
    
    @classmethod
    def get_featured_videos(cls, limit=10):
        """Get featured videos across all places."""
        return cls.query.filter_by(is_featured=True)\
                       .order_by(cls.view_count.desc(), cls.created_at.desc())\
                       .limit(limit).all()
    
    def increment_view_count(self):
        """Increment view count for this video."""
        self.view_count += 1
        db.session.commit()
    
    def get_formatted_duration(self):
        """Get duration in human-readable format."""
        if not self.duration_seconds:
            return None
        
        minutes = self.duration_seconds // 60
        seconds = self.duration_seconds % 60
        
        if minutes > 0:
            return f"{minutes}:{seconds:02d}"
        else:
            return f"0:{seconds:02d}"
    
    def get_youtube_embed_url(self):
        """Convert YouTube watch URL to embed URL."""
        if 'youtube.com/watch?v=' in self.video_url:
            video_id = self.video_url.split('v=')[1].split('&')[0]
            return f"https://www.youtube.com/embed/{video_id}"
        elif 'youtu.be/' in self.video_url:
            video_id = self.video_url.split('youtu.be/')[1].split('?')[0]
            return f"https://www.youtube.com/embed/{video_id}"
        else:
            # If it's already an embed URL or another format, return as is
            return self.video_url
