from flask import Blueprint, request, jsonify
from models.event import PlaceEvent
from models.place import Place
from datetime import date

events_bp = Blueprint('events', __name__)

@events_bp.route('', methods=['GET'])
def get_events():
    """Get events."""
    place_id = request.args.get('place_id', type=int)
    upcoming_only = request.args.get('upcoming', 'true').lower() == 'true'
    
    if place_id:
        if not Place.get_by_id(place_id):
            return jsonify({'error': 'Place not found'}), 404
        
        if upcoming_only:
            events = PlaceEvent.get_upcoming_for_place(place_id)
        else:
            events = PlaceEvent.query.filter_by(place_id=place_id).all()
    else:
        query = PlaceEvent.query
        if upcoming_only:
            query = query.filter(PlaceEvent.start_date >= date.today())
        events = query.order_by(PlaceEvent.start_date).all()
    
    return jsonify([event.to_dict() for event in events])
