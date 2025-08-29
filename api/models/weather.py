from database import db

class PlaceWeather(db.Model):
    __tablename__ = 'place_weather'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    place_id = db.Column(db.Integer, db.ForeignKey('places.id'), nullable=False)
    month = db.Column(db.SmallInteger, nullable=False)  # 1-12
    avg_temp_high = db.Column(db.Numeric(4, 1))
    avg_temp_low = db.Column(db.Numeric(4, 1))
    avg_precipitation = db.Column(db.Numeric(5, 2))  # in mm
    avg_humidity = db.Column(db.SmallInteger)  # percentage
    description = db.Column(db.String(200))
    
    def __repr__(self):
        return f'<PlaceWeather {self.place_id}:{self.month}>'
    
    def to_dict(self):
        """Convert model to dictionary."""
        result = {}
        for column in self.__table__.columns:
            value = getattr(self, column.name)
            result[column.name] = value
        
        # Convert decimal values to float for JSON serialization
        result['avg_temp_high'] = float(result['avg_temp_high']) if result['avg_temp_high'] else None
        result['avg_temp_low'] = float(result['avg_temp_low']) if result['avg_temp_low'] else None
        result['avg_precipitation'] = float(result['avg_precipitation']) if result['avg_precipitation'] else None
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
    def get_for_place(cls, place_id):
        """Get all weather data for a place, ordered by month."""
        return cls.query.filter_by(place_id=place_id).order_by(cls.month).all()
