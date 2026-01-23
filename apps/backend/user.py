from flask import Blueprint, request, jsonify
from db_config import Session
from models import User, Department
from functools import wraps
import jwt
from config import Config

user_bp = Blueprint('user', __name__, url_prefix='/users')

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            try:
                token = auth_header.split(" ")[1]
            except IndexError:
                return jsonify({'message': 'Invalid token format'}), 401
        
        if not token:
            return jsonify({'message': 'Token missing'}), 401
        
        try:
            data = jwt.decode(token, Config.SECRET_KEY, algorithms=['HS256'])
            current_user = data
        except jwt.ExpiredSignatureError:
            return jsonify({'message': 'Token expired'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'message': 'Invalid token'}), 401
        
        return f(current_user, *args, **kwargs)
    return decorated

@user_bp.route('', methods=['GET'])
@token_required
def get_users(current_user):
    """Get all users (admin/hr only)"""
    # Case-insensitive role check
    if current_user['role'].lower() not in ['admin', 'hr']:
        return jsonify({'message': 'Unauthorized'}), 403
    
    session = Session()
    try:
        # Join User with EmployeeProfile and Department
        # We want all users who have a profile (or all users and their profile if exists?)
        # User says "use employee_profiles table".
        # So we query EmployeeProfile and join User.
        from models import EmployeeProfile
        
        results = session.query(User, EmployeeProfile, Department)\
            .outerjoin(EmployeeProfile, User.id == EmployeeProfile.user_id)\
            .outerjoin(Department, User.department_id == Department.id)\
            .all()
        
        users_list = []
        approved_only = request.args.get('approved_only') == 'true'

        for user, profile, dept in results:
            # Determine status
            status = 'Active' # Default
            if profile and profile.profile_status:
                 # Map profile status to display status
                 if profile.profile_status == 'submitted': status = 'Pending'
                 elif profile.profile_status == 'approved': status = 'Active'
                 elif profile.profile_status == 'rejected': status = 'Rejected'
                 else: status = profile.profile_status.capitalize()
            elif user.onboarding_status:
                 status = user.onboarding_status.capitalize()
            
            # Filter if approved_only requested
            if approved_only and status != 'Active':
                continue

            users_list.append({
                'id': user.id,
                'name': user.full_name or "Unknown",
                'email': user.email,
                'role': user.job_title or user.role,
                'designation': user.job_title or (profile.work_location if profile else 'N/A'), # Falback or mix
                'dept': dept.name if dept else 'N/A',
                'status': status,
                'joined': (profile.joining_date.isoformat() if profile and profile.joining_date else 
                          (user.created_at.isoformat() if user.created_at else None))
            })
            
        return jsonify({
            'success': True,
            'users': users_list
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@user_bp.route('/<int:user_id>', methods=['GET'])
@token_required
def get_user(current_user, user_id):
    """Get user by ID"""
    session = Session()
    try:
        user = session.query(User).filter_by(id=user_id).first()
        
        if not user:
            return jsonify({'success': False, 'message': 'User not found'}), 404
        
        # Get joining date from profile
        from models import EmployeeProfile
        profile = session.query(EmployeeProfile).filter_by(user_id=user.id).first()
        joining_date = profile.joining_date.isoformat() if profile and profile.joining_date else None

        return jsonify({
            'success': True,
            'user': {
                'id': user.id,
                'email': user.email,
                'full_name': user.full_name,
                'role': user.role,
                'job_title': user.job_title,
                'department_id': user.department_id,
                'joining_date': joining_date
            }
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()
@user_bp.route('/dashboard-stats', methods=['GET'])
@token_required
def get_dashboard_stats(current_user):
    session = Session()
    try:
        from models import EmployeeProfile
        # Count only approved employees (valid profiles)
        total_employees = session.query(EmployeeProfile).filter_by(profile_status='approved').count()
        pending_onboarding = session.query(EmployeeProfile).filter_by(profile_status='submitted').count()
        
        # Mock/Placeholder values for now until leave system exists
        on_leave = 5 
        active_today = max(0, total_employees - on_leave)
        
        stats = {
            'totalEmployees': total_employees,
            'pendingOnboarding': pending_onboarding,
            'activeToday': active_today,
            'onLeave': on_leave
        }
        return jsonify({'success': True, 'stats': stats}), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()
