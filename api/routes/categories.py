from flask import Blueprint, request, jsonify
from database import db
from models.category import PlaceCategory

categories_bp = Blueprint('categories', __name__)

@categories_bp.route('', methods=['GET'])
def get_categories():
    """Get all place categories."""
    include_inactive = request.args.get('include_inactive', 'false').lower() == 'true'
    parent_id = request.args.get('parent_id', type=int)
    
    query = PlaceCategory.query
    
    if not include_inactive:
        query = query.filter_by(is_active=True)
    
    if parent_id is not None:
        query = query.filter_by(parent_id=parent_id)
    else:
        # Get root categories if no parent_id specified
        query = query.filter_by(parent_id=None)
    
    categories = query.order_by(PlaceCategory.sort_order, PlaceCategory.name).all()
    
    return jsonify([category.to_dict(include_relations=True) for category in categories])

@categories_bp.route('/<int:category_id>', methods=['GET'])
def get_category(category_id):
    """Get a specific category."""
    category = PlaceCategory.get_by_id(category_id)
    if not category:
        return jsonify({'error': 'Category not found'}), 404
    
    return jsonify(category.to_dict(include_relations=True))

@categories_bp.route('', methods=['POST'])
def create_category():
    """Create a new category."""
    data = request.get_json()
    
    if not data or not all(k in data for k in ['name', 'slug']):
        return jsonify({'error': 'Missing required fields: name, slug'}), 400
    
    category = PlaceCategory(
        name=data['name'],
        slug=data['slug'],
        description=data.get('description'),
        icon=data.get('icon'),
        parent_id=data.get('parent_id'),
        sort_order=data.get('sort_order', 0),
        is_active=data.get('is_active', True)
    )
    
    try:
        category.save()
        return jsonify(category.to_dict(include_relations=True)), 201
    except Exception as e:
        return jsonify({'error': 'Failed to create category', 'message': str(e)}), 400

@categories_bp.route('/<int:category_id>', methods=['PUT'])
def update_category(category_id):
    """Update a category."""
    category = PlaceCategory.get_by_id(category_id)
    if not category:
        return jsonify({'error': 'Category not found'}), 404
    
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400
    
    try:
        category.update(**data)
        return jsonify(category.to_dict(include_relations=True))
    except Exception as e:
        return jsonify({'error': 'Failed to update category', 'message': str(e)}), 400

@categories_bp.route('/<int:category_id>', methods=['DELETE'])
def delete_category(category_id):
    """Delete a category."""
    category = PlaceCategory.get_by_id(category_id)
    if not category:
        return jsonify({'error': 'Category not found'}), 404
    
    if category.children:
        return jsonify({'error': 'Cannot delete category with subcategories'}), 400
    
    if category.places:
        return jsonify({'error': 'Cannot delete category with places'}), 400
    
    try:
        category.delete()
        return jsonify({'message': 'Category deleted successfully'})
    except Exception as e:
        return jsonify({'error': 'Failed to delete category', 'message': str(e)}), 400

@categories_bp.route('/tree', methods=['GET'])
def get_category_tree():
    """Get hierarchical category tree."""
    root_categories = PlaceCategory.get_root_categories()
    
    def build_tree(category):
        tree_node = category.to_dict(include_relations=True)
        tree_node['children'] = [build_tree(child) for child in category.children if child.is_active]
        return tree_node
    
    return jsonify([build_tree(category) for category in root_categories])
