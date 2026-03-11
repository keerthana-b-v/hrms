from flask import Blueprint, request, jsonify
from db_config import Session
from models import User, LeaveRequest, Notification
from user import token_required
from datetime import datetime

leave_bp = Blueprint('leave', __name__, url_prefix='/api/leave')

@leave_bp.route('/request', methods=['POST'])
@token_required
def request_leave(current_user):
    data = request.get_json()
    user_id = current_user.get('user_id')
    
    leave_type = data.get('leave_type')
    start_date_str = data.get('start_date')
    end_date_str = data.get('end_date')
    reason = data.get('reason')
    
    if not all([leave_type, start_date_str, end_date_str]):
        return jsonify({'success': False, 'message': 'Missing required fields'}), 400
        
    try:
        start_date = datetime.strptime(start_date_str, '%Y-%m-%d').date()
        end_date = datetime.strptime(end_date_str, '%Y-%m-%d').date()
        
        if start_date > end_date:
            return jsonify({'success': False, 'message': 'Start date cannot be after end date'}), 400
            
        session = Session()
        new_request = LeaveRequest(
            user_id=user_id,
            leave_type=leave_type,
            start_date=start_date,
            end_date=end_date,
            reason=reason,
            status='pending'
        )
        session.add(new_request)
        
        # Notify Manager
        user = session.query(User).filter_by(id=user_id).first()
        if user and user.manager_id:
            notif = Notification(
                user_id=user.manager_id,
                message=f"Leave request from {user.full_name} ({leave_type})",
                type='alert',
                link='/manager/leaves' # Will create this route
            )
            session.add(notif)
            
        session.commit()
        return jsonify({'success': True, 'message': 'Leave request submitted successfully'}), 201
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@leave_bp.route('/my-requests', methods=['GET'])
@token_required
def get_my_leaves(current_user):
    user_id = current_user.get('user_id')
    session = Session()
    try:
        leaves = session.query(LeaveRequest).filter_by(user_id=user_id).order_by(LeaveRequest.created_at.desc()).all()
        return jsonify({
            'success': True,
            'leaves': [{
                'id': l.id,
                'leave_type': l.leave_type,
                'start_date': l.start_date.isoformat(),
                'end_date': l.end_date.isoformat(),
                'reason': l.reason,
                'status': l.status,
                'created_at': l.created_at.isoformat()
            } for l in leaves]
        })
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@leave_bp.route('/pending-approvals', methods=['GET'])
@token_required
def get_pending_leaves(current_user):
    user_id = current_user.get('user_id')
    # Use access_level to determine if they are a manager
    if current_user.get('access_level', 1) < 2:
        return jsonify({'success': False, 'message': 'Unauthorized'}), 403
        
    session = Session()
    try:
        # Get all subordinates
        subordinates = session.query(User).filter_by(manager_id=user_id).all()
        sub_ids = [s.id for s in subordinates]
        
        # Admin/HR might see more, but for now let's focus on direct reports
        leaves = session.query(LeaveRequest).filter(LeaveRequest.user_id.in_(sub_ids), LeaveRequest.status == 'pending').all()
        
        return jsonify({
            'success': True,
            'leaves': [{
                'id': l.id,
                'user_name': l.user.full_name,
                'leave_type': l.leave_type,
                'start_date': l.start_date.isoformat(),
                'end_date': l.end_date.isoformat(),
                'reason': l.reason,
                'status': l.status
            } for l in leaves]
        })
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@leave_bp.route('/all-requests', methods=['GET'])
@token_required
def get_all_leaves(current_user):
    # HR/Admin Level 2+
    if current_user.get('access_level', 1) < 2:
        return jsonify({'success': False, 'message': 'Unauthorized'}), 403
        
    session = Session()
    try:
        leaves = session.query(LeaveRequest).order_by(LeaveRequest.created_at.desc()).all()
        return jsonify({
            'success': True,
            'leaves': [{
                'id': l.id,
                'user_name': l.user.full_name,
                'leave_type': l.leave_type,
                'start_date': l.start_date.isoformat(),
                'end_date': l.end_date.isoformat(),
                'reason': l.reason,
                'status': l.status,
                'created_at': l.created_at.isoformat()
            } for l in leaves]
        })
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@leave_bp.route('/action', methods=['POST'])
@token_required
def leave_action(current_user):
    data = request.get_json()
    leave_id = data.get('leave_id')
    action = data.get('action') # 'approved' or 'rejected'
    print(f"DEBUG: leave_action called for ID {leave_id} with action '{action}'")
    
    if action not in ['approved', 'rejected']:
        return jsonify({'success': False, 'message': 'Invalid action'}), 400
        
    session = Session()
    try:
        leave = session.query(LeaveRequest).filter_by(id=leave_id).first()
        if not leave:
            return jsonify({'success': False, 'message': 'Request not found'}), 404
            
        # Check if current user is the manager of the requester
        if leave.user.manager_id != current_user.get('user_id'):
             # Allow Admin/HR as well
             if current_user.get('access_level', 1) < 3:
                return jsonify({'success': False, 'message': 'Unauthorized'}), 403
                
        leave.status = action
        
        # Notify user
        notif = Notification(
            user_id=leave.user_id,
            message=f"Your leave request has been {action}",
            type='alert',
            link='/emp/leaves'
        )
        session.add(notif)
        
        session.commit()
        return jsonify({'success': True, 'message': f'Leave request {action}'})
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()
