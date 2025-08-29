from flask import Blueprint, request, jsonify
from models.tag import PlaceTag

tags_bp = Blueprint('tags', __name__)

@tags_bp.route('', methods=['GET'])
def get_tags():
    """Get all tags."""
    tags = PlaceTag.query.all()
    return jsonify([tag.to_dict(include_relations=True) for tag in tags])

@tags_bp.route('', methods=['POST'])
def create_tag():
    """Create a new tag."""
    data = request.get_json()
    
    if not data or not all(k in data for k in ['name', 'slug']):
        return jsonify({'error': 'Missing required fields: name, slug'}), 400
    
    tag = PlaceTag(
        name=data['name'],
        slug=data['slug'],
        color=data.get('color')
    )
    
    try:
        tag.save()
        return jsonify(tag.to_dict()), 201
    except Exception as e:
        return jsonify({'error': 'Failed to create tag', 'message': str(e)}), 400
