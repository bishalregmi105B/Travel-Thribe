from flask import Blueprint, jsonify
from models.weather import PlaceWeather
from models.place import Place

weather_bp = Blueprint('weather', __name__)

@weather_bp.route('/places/<int:place_id>', methods=['GET'])
def get_place_weather(place_id):
    """Get weather data for a place."""
    place = Place.get_by_id(place_id)
    if not place:
        return jsonify({'error': 'Place not found'}), 404
    
    weather_data = PlaceWeather.get_for_place(place_id)
    
    return jsonify({
        'weather': [w.to_dict() for w in weather_data],
        'place': place.to_dict()
    })
