from flask import Blueprint, request, jsonify
from models import ServiceBooking, ServiceProvider, Accommodation, LocalService, GuideService
from database import db
from routes.service_providers import token_required
from datetime import datetime, date

bookings_bp = Blueprint('bookings', __name__)

@bookings_bp.route('/', methods=['POST'])
def create_booking():
    """Create a new booking."""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['service_type', 'service_id', 'customer_name', 'customer_email', 'check_in_date', 'total_amount']
        for field in required_fields:
            if not data.get(field):
                return jsonify({'error': f'{field} is required'}), 400
        
        # Validate service exists and get provider
        service_type = data['service_type']
        service_id = data['service_id']
        provider_id = None
        
        if service_type == 'Accommodation':
            service = Accommodation.get_by_id(service_id)
            if not service or not service.is_active:
                return jsonify({'error': 'Accommodation not found or not available'}), 404
            provider_id = service.provider_id
        elif service_type == 'Local Service':
            service = LocalService.get_by_id(service_id)
            if not service or not service.is_active:
                return jsonify({'error': 'Local service not found or not available'}), 404
            provider_id = service.provider_id
        elif service_type == 'Guide Service':
            service = GuideService.get_by_id(service_id)
            if not service or not service.is_active:
                return jsonify({'error': 'Guide service not found or not available'}), 404
            provider_id = service.provider_id
        else:
            return jsonify({'error': 'Invalid service type'}), 400
        
        # Create booking
        booking = ServiceBooking()
        booking.generate_booking_number()
        booking.service_type = service_type
        booking.service_id = service_id
        booking.provider_id = provider_id
        booking.customer_name = data['customer_name']
        booking.customer_email = data['customer_email']
        booking.customer_phone = data.get('customer_phone')
        booking.customer_country = data.get('customer_country')
        booking.group_size = data.get('group_size', 1)
        booking.special_requests = data.get('special_requests')
        
        # Parse dates
        try:
            booking.check_in_date = datetime.strptime(data['check_in_date'], '%Y-%m-%d').date()
            if data.get('check_out_date'):
                booking.check_out_date = datetime.strptime(data['check_out_date'], '%Y-%m-%d').date()
                booking.booking_duration_days = (booking.check_out_date - booking.check_in_date).days
            else:
                booking.booking_duration_days = data.get('booking_duration_days', 1)
        except ValueError:
            return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400
        
        # Pricing
        booking.base_price = data['total_amount']  # Simplified - in real app, calculate from service
        booking.additional_charges = data.get('additional_charges', 0.00)
        booking.discount_amount = data.get('discount_amount', 0.00)
        booking.total_amount = data['total_amount']
        booking.currency_code = data.get('currency_code', 'NPR')
        booking.advance_paid = data.get('advance_paid', 0.00)
        booking.balance_due = booking.total_amount - booking.advance_paid
        
        # Payment details
        booking.payment_method = data.get('payment_method')
        booking.payment_reference = data.get('payment_reference')
        
        # Notes
        booking.customer_notes = data.get('customer_notes')
        
        booking.save()
        
        return jsonify({
            'message': 'Booking created successfully',
            'booking': booking.to_dict(include_relations=True)
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/<int:booking_id>', methods=['GET'])
def get_booking(booking_id):
    """Get specific booking details."""
    try:
        booking = ServiceBooking.get_by_id(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        return jsonify(booking.to_dict(include_relations=True)), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/booking-number/<string:booking_number>', methods=['GET'])
def get_booking_by_number(booking_number):
    """Get booking by booking number."""
    try:
        booking = ServiceBooking.get_by_booking_number(booking_number)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        return jsonify(booking.to_dict(include_relations=True)), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/<int:booking_id>/confirm', methods=['POST'])
@token_required
def confirm_booking(current_provider, booking_id):
    """Confirm a booking (provider only)."""
    try:
        booking = ServiceBooking.get_by_id(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        if booking.provider_id != current_provider.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        if booking.booking_status != 'Pending':
            return jsonify({'error': 'Booking cannot be confirmed'}), 400
        
        booking.confirm_booking()
        
        return jsonify({
            'message': 'Booking confirmed successfully',
            'booking': booking.to_dict(include_relations=True)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/<int:booking_id>/cancel', methods=['POST'])
def cancel_booking(booking_id):
    """Cancel a booking."""
    try:
        booking = ServiceBooking.get_by_id(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        data = request.get_json()
        reason = data.get('reason', 'No reason provided')
        
        if booking.booking_status in ['Cancelled', 'Completed']:
            return jsonify({'error': 'Booking cannot be cancelled'}), 400
        
        booking.cancel_booking(reason)
        
        return jsonify({
            'message': 'Booking cancelled successfully',
            'booking': booking.to_dict(include_relations=True)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/<int:booking_id>/complete', methods=['POST'])
@token_required
def complete_booking(current_provider, booking_id):
    """Mark booking as completed (provider only)."""
    try:
        booking = ServiceBooking.get_by_id(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        if booking.provider_id != current_provider.id:
            return jsonify({'error': 'Unauthorized'}), 403
        
        if booking.booking_status != 'Confirmed':
            return jsonify({'error': 'Only confirmed bookings can be completed'}), 400
        
        booking.complete_booking()
        
        return jsonify({
            'message': 'Booking completed successfully',
            'booking': booking.to_dict(include_relations=True)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/my-bookings', methods=['GET'])
@token_required
def get_my_bookings(current_provider):
    """Get bookings for current provider."""
    try:
        status = request.args.get('status')
        page = request.args.get('page', 1, type=int)
        per_page = min(request.args.get('per_page', 20, type=int), 100)
        
        bookings = ServiceBooking.get_by_provider(current_provider.id, status)
        
        # Apply pagination
        total = len(bookings)
        start = (page - 1) * per_page
        end = start + per_page
        paginated_bookings = bookings[start:end]
        
        return jsonify({
            'bookings': [booking.to_dict(include_relations=True) for booking in paginated_bookings],
            'pagination': {
                'page': page,
                'per_page': per_page,
                'total': total,
                'pages': (total + per_page - 1) // per_page
            },
            'status_filter': status
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/upcoming', methods=['GET'])
@token_required
def get_upcoming_bookings(current_provider):
    """Get upcoming bookings for provider."""
    try:
        limit = request.args.get('limit', 10, type=int)
        
        bookings = ServiceBooking.get_upcoming(current_provider.id)[:limit]
        
        return jsonify({
            'bookings': [booking.to_dict(include_relations=True) for booking in bookings],
            'total_upcoming': len(bookings)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/date-range', methods=['GET'])
@token_required
def get_bookings_by_date_range(current_provider):
    """Get bookings within a date range."""
    try:
        start_date_str = request.args.get('start_date')
        end_date_str = request.args.get('end_date')
        
        if not start_date_str or not end_date_str:
            return jsonify({'error': 'start_date and end_date are required'}), 400
        
        try:
            start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
            end_date = datetime.strptime(end_date_str, '%Y-%m-%d').date()
        except ValueError:
            return jsonify({'error': 'Invalid date format. Use YYYY-MM-DD'}), 400
        
        bookings = ServiceBooking.get_by_date_range(start_date, end_date, current_provider.id)
        
        return jsonify({
            'bookings': [booking.to_dict(include_relations=True) for booking in bookings],
            'date_range': {
                'start_date': start_date_str,
                'end_date': end_date_str
            },
            'total_bookings': len(bookings)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/<int:booking_id>/payment', methods=['PUT'])
def update_payment(booking_id):
    """Update payment information for a booking."""
    try:
        booking = ServiceBooking.get_by_id(booking_id)
        
        if not booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        data = request.get_json()
        
        # Update payment fields
        if 'payment_status' in data:
            booking.payment_status = data['payment_status']
        if 'advance_paid' in data:
            booking.advance_paid = data['advance_paid']
            booking.balance_due = booking.total_amount - booking.advance_paid
        if 'payment_method' in data:
            booking.payment_method = data['payment_method']
        if 'payment_reference' in data:
            booking.payment_reference = data['payment_reference']
        
        booking.save()
        
        return jsonify({
            'message': 'Payment information updated successfully',
            'booking': booking.to_dict(include_relations=True)
        }), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@bookings_bp.route('/<int:booking_id>/status', methods=['PUT'])
def update_booking_status(booking_id):
    """Update booking status for both regular and user bookings."""
    try:
        data = request.get_json()
        
        if not data.get('status'):
            return jsonify({'error': 'Status is required'}), 400
        
        # First try regular ServiceBooking table
        booking = ServiceBooking.get_by_id(booking_id)
        if booking:
            # Update regular booking status
            booking.booking_status = data['status']
            booking.save()
            
            return jsonify({
                'message': 'Booking status updated successfully',
                'booking': booking.to_dict(include_relations=True)
            }), 200
        
        # If not found in regular bookings, try user_bookings table
        from sqlalchemy import text
        get_user_booking_query = text("SELECT * FROM user_bookings WHERE id = :booking_id")
        result = db.session.execute(get_user_booking_query, {'booking_id': booking_id})
        user_booking = result.fetchone()
        
        if not user_booking:
            return jsonify({'error': 'Booking not found'}), 404
        
        # Update user booking status
        update_data = {
            'status': data['status'],
            'booking_id': booking_id
        }
        
        # Set appropriate timestamp based on status
        if data['status'] == 'confirmed':
            update_data['confirmed_at'] = datetime.utcnow()
        elif data['status'] == 'cancelled':
            update_data['cancelled_at'] = datetime.utcnow()
        elif data['status'] == 'completed':
            update_data['completed_at'] = datetime.utcnow()
        
        update_query = text("""
            UPDATE user_bookings SET 
                booking_status = :status,
                confirmed_at = CASE WHEN :status = 'confirmed' THEN CURRENT_TIMESTAMP ELSE confirmed_at END,
                cancelled_at = CASE WHEN :status = 'cancelled' THEN CURRENT_TIMESTAMP ELSE cancelled_at END,
                completed_at = CASE WHEN :status = 'completed' THEN CURRENT_TIMESTAMP ELSE completed_at END,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = :booking_id
        """)
        
        db.session.execute(update_query, update_data)
        db.session.commit()
        
        # Get updated user booking
        updated_result = db.session.execute(get_user_booking_query, {'booking_id': booking_id})
        updated_booking = dict(updated_result.fetchone()._mapping)
        
        return jsonify({
            'message': 'Booking status updated successfully',
            'booking': updated_booking
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to update booking status', 'message': str(e)}), 500

@bookings_bp.route('/statistics', methods=['GET'])
@token_required
def get_booking_statistics(current_provider):
    """Get booking statistics for provider."""
    try:
        # Get all bookings for provider
        all_bookings = ServiceBooking.get_by_provider(current_provider.id)
        
        # Calculate statistics
        total_bookings = len(all_bookings)
        confirmed_bookings = len([b for b in all_bookings if b.booking_status == 'Confirmed'])
        completed_bookings = len([b for b in all_bookings if b.booking_status == 'Completed'])
        cancelled_bookings = len([b for b in all_bookings if b.booking_status == 'Cancelled'])
        pending_bookings = len([b for b in all_bookings if b.booking_status == 'Pending'])
        
        # Revenue calculations
        total_revenue = sum([float(b.total_amount) for b in all_bookings if b.booking_status == 'Completed'])
        pending_revenue = sum([float(b.total_amount) for b in all_bookings if b.booking_status in ['Confirmed', 'Pending']])
        
        # Recent bookings (last 30 days)
        from datetime import timedelta
        thirty_days_ago = date.today() - timedelta(days=30)
        recent_bookings = [b for b in all_bookings if b.booking_date.date() >= thirty_days_ago]
        
        statistics = {
            'total_bookings': total_bookings,
            'confirmed_bookings': confirmed_bookings,
            'completed_bookings': completed_bookings,
            'cancelled_bookings': cancelled_bookings,
            'pending_bookings': pending_bookings,
            'total_revenue': total_revenue,
            'pending_revenue': pending_revenue,
            'recent_bookings_count': len(recent_bookings),
            'booking_status_breakdown': {
                'Confirmed': confirmed_bookings,
                'Completed': completed_bookings,
                'Cancelled': cancelled_bookings,
                'Pending': pending_bookings
            }
        }
        
        return jsonify(statistics), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500
