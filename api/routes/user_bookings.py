from flask import Blueprint, request, jsonify
from database import db
from models.user import User
from models.service_provider import ServiceProvider
from models.accommodation import Accommodation
from models.local_service import LocalService
from models.guide_service import GuideService
from routes.auth import token_required
import uuid
from datetime import datetime, timedelta
import json
from decimal import Decimal

user_bookings_bp = Blueprint('user_bookings', __name__)

@user_bookings_bp.route('/user', methods=['POST'])
@token_required
def create_user_booking(current_user):
    """Create a new booking for a user."""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['booking_type', 'service_id', 'guest_count', 'check_in_date', 'contact_name', 'contact_email']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400
        
        # Validate booking type
        if data['booking_type'] not in ['accommodation', 'local_service', 'guide_service', 'place_entry']:
            return jsonify({'error': 'Invalid booking type'}), 400
        
        # Get service details and calculate pricing
        service = None
        base_price = 0
        
        if data['booking_type'] == 'accommodation':
            service = Accommodation.query.get(data['service_id'])
            if not service:
                return jsonify({'error': 'Accommodation not found'}), 404
            base_price = service.price_per_night or 0
            
        elif data['booking_type'] == 'local_service':
            service = LocalService.query.get(data['service_id'])
            if not service:
                return jsonify({'error': 'Local service not found'}), 404
            base_price = service.base_price or 0
            
        elif data['booking_type'] == 'guide_service':
            service = GuideService.query.get(data['service_id'])
            if not service:
                return jsonify({'error': 'Guide service not found'}), 404
            base_price = service.daily_rate or 0
            
        elif data['booking_type'] == 'place_entry':
            # For place entry, we need to get place information
            try:
                from models.place import Place
                print(f"Looking for place with ID: {data['service_id']}")
                service = Place.query.get(data['service_id'])
                print(f"Place found: {service is not None}")
                if service:
                    print(f"Place name: {service.name}, Entry fee: {service.entry_fee}")
                if not service:
                    print(f"❌ Place with ID {data['service_id']} not found in database")
                    return jsonify({'error': 'Place not found'}), 404
                base_price = service.entry_fee or 0
                print(f"Base price for place entry: {base_price}")
            except ImportError as e:
                print(f"❌ Failed to import Place model: {e}")
                return jsonify({'error': 'Place model not available'}), 500
            except Exception as e:
                print(f"❌ Error getting place data: {e}")
                return jsonify({'error': 'Failed to get place information'}), 500
        
        # Calculate duration and total amount
        duration_days = data.get('duration_days', 1)
        if data.get('check_out_date'):
            check_in = datetime.strptime(data['check_in_date'], '%Y-%m-%d')
            check_out = datetime.strptime(data['check_out_date'], '%Y-%m-%d')
            duration_days = (check_out - check_in).days
            if duration_days <= 0:
                duration_days = 1
        
        guest_count = data['guest_count']
        
        # Convert all values to Decimal for proper financial calculations
        base_price_decimal = Decimal(str(base_price)) if base_price else Decimal('0')
        duration_decimal = Decimal(str(duration_days))
        guest_count_decimal = Decimal(str(guest_count))
        tax_rate = Decimal('0.13')  # 13% VAT
        service_fee = Decimal('50')  # Service fee
        
        subtotal = base_price_decimal * duration_decimal * guest_count_decimal
        taxes = subtotal * tax_rate
        total_amount = subtotal + taxes + service_fee
        
        # Create booking record
        booking_data = {
            'user_id': current_user.id,
            'booking_type': data['booking_type'],
            'service_id': data['service_id'],
            'place_id': data.get('place_id'),
            'booking_reference': f"BK{datetime.now().strftime('%Y%m%d')}{uuid.uuid4().hex[:6].upper()}",
            'guest_count': guest_count,
            'check_in_date': data['check_in_date'],
            'check_out_date': data.get('check_out_date'),
            'duration_days': duration_days,
            'base_price': subtotal,
            'taxes': taxes,
            'fees': service_fee,
            'total_amount': total_amount,
            'currency': 'NPR',
            'booking_status': 'pending',
            'payment_status': 'pending',
            'contact_name': data['contact_name'],
            'contact_email': data['contact_email'],
            'contact_phone': data.get('contact_phone'),
            'special_requests': data.get('special_requests'),
            'booked_at': datetime.utcnow()
        }
        
        # Insert into user_bookings table
        from sqlalchemy import text
        query = text("""
            INSERT INTO user_bookings (
                user_id, booking_type, service_id, place_id, booking_reference,
                guest_count, check_in_date, check_out_date, duration_days,
                base_price, taxes, fees, total_amount, currency,
                booking_status, payment_status, contact_name, contact_email,
                contact_phone, special_requests, booked_at
            ) VALUES (
                :user_id, :booking_type, :service_id, :place_id, :booking_reference,
                :guest_count, :check_in_date, :check_out_date, :duration_days,
                :base_price, :taxes, :fees, :total_amount, :currency,
                :booking_status, :payment_status, :contact_name, :contact_email,
                :contact_phone, :special_requests, :booked_at
            )
        """)
        
        result = db.session.execute(query, booking_data)
        booking_id = result.lastrowid
        db.session.commit()
        
        # Get the created booking
        booking = get_booking_by_id(booking_id)
        
        return jsonify({
            'message': 'Booking created successfully',
            'booking': booking
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to create booking', 'message': str(e)}), 500

@user_bookings_bp.route('/user', methods=['GET'])
@token_required
def get_user_bookings(current_user):
    """Get all bookings for the current user."""
    try:
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)
        status = request.args.get('status')
        
        from sqlalchemy import text
        
        # Build query
        where_clause = "WHERE user_id = :user_id"
        params = {'user_id': current_user.id}
        
        if status:
            where_clause += " AND booking_status = :status"
            params['status'] = status
        
        # Get total count
        count_query = text(f"SELECT COUNT(*) as total FROM user_bookings {where_clause}")
        total = db.session.execute(count_query, params).fetchone().total
        
        # Get bookings
        offset = (page - 1) * per_page
        query = text(f"""
            SELECT * FROM user_bookings 
            {where_clause}
            ORDER BY booked_at DESC
            LIMIT :limit OFFSET :offset
        """)
        params.update({'limit': per_page, 'offset': offset})
        
        result = db.session.execute(query, params)
        bookings = [dict(row._mapping) for row in result]
        
        # Calculate pagination
        total_pages = (total + per_page - 1) // per_page
        
        return jsonify({
            'bookings': bookings,
            'pagination': {
                'page': page,
                'pages': total_pages,
                'per_page': per_page,
                'total': total,
                'has_next': page < total_pages,
                'has_prev': page > 1
            }
        }), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to fetch bookings', 'message': str(e)}), 500

@user_bookings_bp.route('/user/<booking_id>', methods=['GET'])
@token_required
def get_user_booking(current_user, booking_id):
    """Get a specific booking for the current user."""
    try:
        booking = get_booking_by_id(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        if booking['user_id'] != current_user.id:
            return jsonify({'error': 'Access denied'}), 403
        
        return jsonify(booking), 200
        
    except Exception as e:
        return jsonify({'error': 'Failed to fetch booking', 'message': str(e)}), 500

@user_bookings_bp.route('/user/<booking_id>/payment', methods=['PUT'])
@token_required
def update_user_booking_payment(current_user, booking_id):
    """Update payment status for a user booking."""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['payment_status', 'payment_method', 'payment_reference']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400
        
        # Check if booking exists and belongs to user
        booking = get_booking_by_id(booking_id)
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        if booking['user_id'] != current_user.id:
            return jsonify({'error': 'Access denied'}), 403
        
        # Update payment information
        from sqlalchemy import text
        update_data = {
            'payment_status': data['payment_status'],
            'payment_method': data['payment_method'],
            'payment_reference': data['payment_reference'],
            'transaction_id': data.get('transaction_id'),
            'booking_id': booking_id
        }
        
        # If payment is successful, update booking status
        if data['payment_status'] == 'paid':
            update_data['booking_status'] = 'confirmed'
            update_data['confirmed_at'] = datetime.utcnow()
        
        query = text("""
            UPDATE user_bookings SET 
                payment_status = :payment_status,
                payment_method = :payment_method,
                payment_reference = :payment_reference,
                payment_reference = :transaction_id,
                booking_status = COALESCE(:booking_status, booking_status),
                confirmed_at = COALESCE(:confirmed_at, confirmed_at),
                updated_at = CURRENT_TIMESTAMP
            WHERE id = :booking_id
        """)
        
        db.session.execute(query, update_data)
        db.session.commit()
        
        # Get updated booking
        updated_booking = get_booking_by_id(booking_id)
        
        return jsonify({
            'message': 'Payment updated successfully',
            'booking': updated_booking
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to update payment', 'message': str(e)}), 500

@user_bookings_bp.route('/user/<booking_id>/cancel', methods=['PUT'])
@token_required
def cancel_user_booking(current_user, booking_id):
    """Cancel a user booking."""
    try:
        # Check if booking exists and belongs to user
        booking = get_booking_by_id(booking_id)
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        if booking['user_id'] != current_user.id:
            return jsonify({'error': 'Access denied'}), 403
        
        # Check if booking can be cancelled
        if booking['booking_status'] in ['completed', 'cancelled']:
            return jsonify({'error': 'Booking cannot be cancelled'}), 400
        
        # Update booking status
        from sqlalchemy import text
        query = text("""
            UPDATE user_bookings SET 
                booking_status = 'cancelled',
                cancelled_at = CURRENT_TIMESTAMP,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = :booking_id
        """)
        
        db.session.execute(query, {'booking_id': booking_id})
        db.session.commit()
        
        return jsonify({
            'message': 'Booking cancelled successfully'
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to cancel booking', 'message': str(e)}), 500

def get_booking_by_id(booking_id):
    """Helper function to get booking by ID."""
    try:
        from sqlalchemy import text
        query = text("SELECT * FROM user_bookings WHERE id = :booking_id")
        result = db.session.execute(query, {'booking_id': booking_id})
        row = result.fetchone()
        
        if row:
            return dict(row._mapping)
        return None
        
    except Exception:
        return None
