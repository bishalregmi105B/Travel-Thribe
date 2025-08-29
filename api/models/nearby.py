from database import db

class PlaceNearby(db.Model):
    __tablename__ = 'place_nearby'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    place_id = db.Column(db.Integer, db.ForeignKey('places.id'), nullable=False)
    nearby_place_id = db.Column(db.Integer, db.ForeignKey('places.id'), nullable=False)
    distance_km = db.Column(db.Numeric(6, 2))
    travel_time_minutes = db.Column(db.Integer)
    transportation_method = db.Column(db.String(50))  # Walking, Driving, Public Transport
    
    # Relationships
    nearby_place = db.relationship('Place', foreign_keys=[nearby_place_id])
    
    __table_args__ = (db.CheckConstraint('place_id != nearby_place_id', name='check_different_places'),)
    
    def __repr__(self):
        return f'<PlaceNearby {self.place_id}:{self.nearby_place_id}>'
    
    def to_dict(self):
        """Convert model to dictionary."""
        result = {}
        for column in self.__table__.columns:
            value = getattr(self, column.name)
            result[column.name] = value
        
        # Convert decimal to float for JSON serialization
        result['distance_km'] = float(result['distance_km']) if result['distance_km'] else None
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
    
    @classmethod
    def get_for_place(cls, place_id, limit=None):
        """Get nearby places for a given place."""
        query = cls.query.filter_by(place_id=place_id).order_by(cls.distance_km)
        
        if limit:
            query = query.limit(limit)
        
        return query.all()
