from flask import Blueprint, request, jsonify
from database import db
from models.image import PlaceImage
from models.place import Place

images_bp = Blueprint('images', __name__)

@images_bp.route('/places/<int:place_id>', methods=['GET'])
def get_place_images(place_id):
    """Get images for a place."""
    place = Place.get_by_id(place_id)
    if not place:
        return jsonify({'error': 'Place not found'}), 404
    
    image_type = request.args.get('type')
    
    query = PlaceImage.query.filter_by(place_id=place_id)
    if image_type:
        query = query.filter_by(image_type=image_type)
    
    images = query.order_by(PlaceImage.sort_order, PlaceImage.created_at).all()
    
    return jsonify({
        'images': [image.to_dict() for image in images],
        'place': place.to_dict()
    })

@images_bp.route('', methods=['POST'])
def upload_image():
    """Upload a new image."""
    data = request.get_json()
    
    if not data or 'place_id' not in data or 'filename' not in data:
        return jsonify({'error': 'Missing required fields: place_id, filename'}), 400
    
    if not Place.get_by_id(data['place_id']):
        return jsonify({'error': 'Invalid place_id'}), 400
    
    image = PlaceImage(
        place_id=data['place_id'],
        filename=data['filename'],
        original_filename=data.get('original_filename'),
        alt_text=data.get('alt_text'),
        caption=data.get('caption'),
        image_type=data.get('image_type', 'Gallery'),
        file_size=data.get('file_size'),
        width=data.get('width'),
        height=data.get('height'),
        sort_order=data.get('sort_order', 0),
        is_primary=data.get('is_primary', False)
    )
    
    try:
        image.save()
        return jsonify(image.to_dict()), 201
    except Exception as e:
        return jsonify({'error': 'Failed to save image', 'message': str(e)}), 400

@images_bp.route('/<int:image_id>', methods=['DELETE'])
def delete_image(image_id):
    """Delete an image."""
    image = PlaceImage.get_by_id(image_id)
    if not image:
        return jsonify({'error': 'Image not found'}), 404
    
    try:
        image.delete()
        return jsonify({'message': 'Image deleted successfully'})
    except Exception as e:
        return jsonify({'error': 'Failed to delete image', 'message': str(e)}), 400
