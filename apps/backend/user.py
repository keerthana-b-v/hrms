from flask import Blueprint, request, jsonify
from db_config import Session
from models import User, Department
from functools import wraps
import jwt
from config import Config
from datetime import date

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
    if current_user['role'].lower() not in ['admin', 'hr', 'hr_intern']:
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
            # Determine display status
            status = 'Active' # Default
            if profile and profile.profile_status:
                 if profile.profile_status == 'submitted': status = 'Pending'
                 elif profile.profile_status == 'approved': status = 'Active'
                 elif profile.profile_status == 'rejected': status = 'Rejected'
                 else: status = profile.profile_status.capitalize()
            elif user.onboarding_status:
                 # Normalize 'completed' to 'Active' for HR views
                 status = 'Active' if user.onboarding_status == 'completed' else user.onboarding_status.capitalize()
            else:
                 status = 'Pending'
            
            # Filter if approved_only requested
            if approved_only and status != 'Active':
                continue

            users_list.append({
                'id': user.id,
                'name': user.full_name or "Unknown",
                'email': user.email,
                'role': user.job_title.name if user.job_title else user.role, 
                'designation': user.job_title.name if user.job_title else (profile.work_location if profile else 'N/A'),
                'dept': dept.name if dept else 'N/A',
                'status': status,
                'access_level': user.access_level,
                'manager_name': user.manager.full_name if user.manager else 'Head Office',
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
                'job_title': user.job_title.name if user.job_title else None,
                'department_id': user.department_id,
                'joining_date': joining_date,
                'onboarding_status': user.onboarding_status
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
        from models import EmployeeProfile, Attendance, Role, user_roles
        user_id = current_user.get('user_id')
        access_level = current_user.get('access_level', 1)
        today = date.today()
        
        if access_level >= 3: # Admin/HR Head - Global Stats
            total_employees = session.query(User).count()
            pending_onboarding = session.query(EmployeeProfile).filter_by(profile_status='submitted').count()
            active_today = session.query(Attendance).filter_by(date=today).filter(Attendance.check_in != None).count()
            on_leave = session.query(Attendance).filter_by(date=today, status='Absent').count() # Simple mapping
        elif access_level == 2: # Manager - Team Stats
            total_employees = session.query(User).filter_by(manager_id=user_id).count()
            pending_onboarding = session.query(User).join(EmployeeProfile).filter(User.manager_id == user_id, EmployeeProfile.profile_status == 'submitted').count()
            active_today = session.query(Attendance).join(User).filter(User.manager_id == user_id, Attendance.date == today, Attendance.check_in != None).count()
            on_leave = session.query(Attendance).join(User).filter(User.manager_id == user_id, Attendance.date == today, Attendance.status == 'Absent').count()
        else: # Employee - Personal/Peer Stats
            dept_id = current_user.get('department_id')
            total_employees = session.query(User).filter_by(department_id=dept_id).count()
            pending_onboarding = 0
            active_today = session.query(Attendance).join(User).filter(User.department_id == dept_id, Attendance.date == today, Attendance.check_in != None).count()
            on_leave = session.query(Attendance).join(User).filter(User.department_id == dept_id, Attendance.date == today, Attendance.status == 'Absent').count()

        return jsonify({
            'success': True,
            'stats': {
                'totalEmployees': total_employees,
                'pendingOnboarding': pending_onboarding,
                'activeToday': active_today,
                'onLeave': 0
            }
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@user_bp.route('/<int:user_id>', methods=['PATCH'])
@token_required
def update_user(current_user, user_id):
    """Update user details (Admin only)"""
    if current_user.get('access_level', 1) < 3:
        return jsonify({'message': 'Unauthorized - Admin only'}), 403
    
    session = Session()
    try:
        user = session.query(User).filter_by(id=user_id).first()
        if not user:
            return jsonify({'success': False, 'message': 'User not found'}), 404
        
        data = request.json
        if 'access_level' in data:
            user.access_level = int(data['access_level'])
        if 'full_name' in data:
            user.full_name = data['full_name']
        if 'department_id' in data:
            user.department_id = data['department_id']
        if 'manager_id' in data:
            user.manager_id = data['manager_id']
        
        session.commit()
        return jsonify({'success': True, 'message': 'User updated successfully'}), 200
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@user_bp.route('/<int:user_id>', methods=['DELETE'])
@token_required
def delete_user(current_user, user_id):
    """Delete user (Admin only)"""
    if current_user.get('access_level', 1) < 3:
        return jsonify({'message': 'Unauthorized - Admin only'}), 403
    
    session = Session()
    try:
        user = session.query(User).filter_by(id=user_id).first()
        if not user:
            return jsonify({'success': False, 'message': 'User not found'}), 404
        
        # Also clean up profile
        from models import EmployeeProfile
        profile = session.query(EmployeeProfile).filter_by(user_id=user_id).first()
        if profile:
            session.delete(profile)
            
        session.delete(user)
        session.commit()
        return jsonify({'success': True, 'message': 'User deleted successfully'}), 200
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@user_bp.route('/hierarchy', methods=['GET'])
@token_required
def get_hierarchy(current_user):
    """Returns the company hierarchy structure"""
    session = Session()
    try:
        users = session.query(User).all()
        
        # Build a flat list with basic info
        hierarchy_data = []
        for u in users:
            hierarchy_data.append({
                'id': u.id,
                'name': u.full_name,
                'email': u.email,
                'role': u.role,
                'job_title': u.job_title.name if u.job_title else 'Employee',
                'manager_id': u.manager_id,
                'access_level': u.access_level
            })
            
        return jsonify({
            'success': True,
            'hierarchy': hierarchy_data
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()
