from database import db
from .base import BaseModel

class Country(BaseModel):
    __tablename__ = 'countries'
    
    name = db.Column(db.String(100), nullable=False, unique=True)
    iso_code = db.Column(db.String(2), nullable=False, unique=True)
    iso3_code = db.Column(db.String(3), nullable=False, unique=True)
    continent = db.Column(db.String(50), nullable=False)
    currency_code = db.Column(db.String(3))
    phone_code = db.Column(db.String(10))
    timezone_offset = db.Column(db.String(10))
    
    # Relationships
    states = db.relationship('State', backref='country', lazy=True, cascade='all, delete-orphan')
    cities = db.relationship('City', backref='country', lazy=True, cascade='all, delete-orphan')
    places = db.relationship('Place', backref='country', lazy=True, cascade='all, delete-orphan')
    
    def __repr__(self):
        return f'<Country {self.name}>'
    
    def to_dict(self, include_relations=False):
        data = super().to_dict()
        if include_relations:
            data['states_count'] = len(self.states)
            data['cities_count'] = len(self.cities)
            data['places_count'] = len(self.places)
        return data

class State(BaseModel):
    __tablename__ = 'states'
    
    country_id = db.Column(db.Integer, db.ForeignKey('countries.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    code = db.Column(db.String(10))
    
    # Relationships
    cities = db.relationship('City', backref='state', lazy=True, cascade='all, delete-orphan')
    places = db.relationship('Place', backref='state', lazy=True)
    
    __table_args__ = (db.UniqueConstraint('name', 'country_id', name='unique_state_country'),)
    
    def __repr__(self):
        return f'<State {self.name}>'
    
    def to_dict(self, include_relations=False):
        data = super().to_dict()
        if include_relations:
            data['country_name'] = self.country.name if self.country else None
            data['cities_count'] = len(self.cities)
            data['places_count'] = len(self.places)
        return data

class City(BaseModel):
    __tablename__ = 'cities'
    
    state_id = db.Column(db.Integer, db.ForeignKey('states.id'), nullable=True)
    country_id = db.Column(db.Integer, db.ForeignKey('countries.id'), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    latitude = db.Column(db.Numeric(10, 8))
    longitude = db.Column(db.Numeric(11, 8))
    population = db.Column(db.Integer)
    elevation_meters = db.Column(db.Integer)
    timezone = db.Column(db.String(50))
    
    # Relationships
    places = db.relationship('Place', backref='city', lazy=True)
    
    def __repr__(self):
        return f'<City {self.name}>'
    
    def to_dict(self, include_relations=False):
        data = super().to_dict()
        data['latitude'] = float(data['latitude']) if data['latitude'] else None
        data['longitude'] = float(data['longitude']) if data['longitude'] else None
        
        if include_relations:
            data['country_name'] = self.country.name if self.country else None
            data['state_name'] = self.state.name if self.state else None
            data['places_count'] = len(self.places)
        return data
