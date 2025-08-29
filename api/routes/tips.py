from flask import Blueprint, request, jsonify
from models.tip import PlaceTip
from models.place import Place

tips_bp = Blueprint('tips', __name__)

@tips_bp.route('/places/<int:place_id>', methods=['GET'])
def get_place_tips(place_id):
    """Get tips for a place."""
    place = Place.get_by_id(place_id)
    if not place:
        return jsonify({'error': 'Place not found'}), 404
    
    tip_type = request.args.get('type')
    limit = request.args.get('limit', type=int)
    
    tips = PlaceTip.get_for_place(place_id, tip_type=tip_type, limit=limit)
    
    return jsonify({
        'tips': [tip.to_dict() for tip in tips],
        'place': place.to_dict()
    })
