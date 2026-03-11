from flask import Blueprint, request, jsonify
from db_config import Session
from models import User, OTPCode, Department
from email_utils import generate_otp, send_otp_email
from datetime import datetime, timedelta, timezone
import jwt
from config import Config
import bcrypt

auth_bp = Blueprint('auth', __name__, url_prefix='/auth')

@auth_bp.route('/login-password', methods=['POST'])
def login_with_password():
    """Standard password-based login"""
    data = request.get_json()
    email = data.get('email')
    password = data.get('password')
    
    if not email or not password:
        return jsonify({'success': False, 'message': 'Email and password required'}), 400
    
    session = Session()
    try:
        user = session.query(User).filter_by(email=email).first()
        
        if not user or not bcrypt.checkpw(password.encode('utf-8'), user.password_hash.encode('utf-8')):
            return jsonify({'success': False, 'message': 'Invalid email or password'}), 401
        
        # Fetch Department Name
        department_name = None
        if user.department_id:
             dept = session.query(Department).filter_by(id=user.department_id).first()
             if dept:
                 department_name = dept.name

        # FIX: Ensure the role is consistently lowercased and stripped of whitespace
        # user_role = user.role.lower().strip() if user.role else "employee"
        
        # New Role Logic (Multi-role)
        roles_list = [r.name for r in user.roles] if user.roles else ["employee"]
        
        # Determine primary role for frontend routing
        primary_role = "employee"
        if "admin" in roles_list: primary_role = "admin"
        elif "hr" in roles_list: primary_role = "hr"
        elif "hr_intern" in roles_list: primary_role = "hr_intern"
        elif "manager" in roles_list: primary_role = "manager"
        
        # Generate JWT token
        token = jwt.encode({
            'user_id': user.id,
            'full_name': user.full_name,
            'email': user.email,
            'job_title': user.job_title.name if user.job_title else None,
            'role': primary_role, # Backward compatibility (singular)
            'roles': roles_list,  # New multi-role array
            'access_level': user.access_level or 1, # Unified permission level
            'department_id': user.department_id,
            'department': department_name,
            'onboarding_status': user.onboarding_status,
            'exp': datetime.now(timezone.utc) + timedelta(hours=24)
        }, Config.SECRET_KEY, algorithm='HS256')
        
        response_data = {
            'success': True,
            'token': token,
            'user': {
                'id': user.id,
                'full_name': user.full_name,
                'email': user.email,
                'job_title' : user.job_title.name if user.job_title else None,
                'role': primary_role, 
                'roles': roles_list,
                'access_level': user.access_level or 1,
                'department_id': user.department_id,
                'department': department_name,
                'onboarding_status': user.onboarding_status,
            }
        }
        
        return jsonify(response_data), 200
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@auth_bp.route('/request-otp', methods=['POST'])
def request_password_reset_otp():
    """Request OTP for password reset/forgot password"""
    data = request.get_json()
    email = data.get('email')
    
    if not email:
        return jsonify({'success': False, 'message': 'Email required'}), 400
    
    session = Session()
    try:
        user = session.query(User).filter_by(email=email).first()
        
        if not user:
            # Don't reveal if email exists (security best practice)
            return jsonify({'success': True, 'message': 'If email exists, OTP will be sent'}), 200
        
        # Generate and send OTP
        otp = generate_otp()
        send_otp_email(email, otp)
        
        # Store OTP in database
        otp_record = OTPCode(email=email, otp_code=otp)
        session.add(otp_record)
        session.commit()
        
        return jsonify({'success': True, 'message': 'OTP sent to email'}), 200
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@auth_bp.route('/verify-otp', methods=['POST'])
def verify_otp():
    """Verify OTP for password reset"""
    data = request.get_json()
    email = data.get('email')
    otp = data.get('otp')
    
    if not email or not otp:
        return jsonify({'success': False, 'message': 'Email and OTP required'}), 400
    
    session = Session()
    try:
        # Find valid OTP
        otp_record = session.query(OTPCode).filter_by(
            email=email,
            otp_code=otp,
            is_used=False
        ).order_by(OTPCode.created_at.desc()).first()
        
        if not otp_record:
            return jsonify({'success': False, 'message': 'Invalid OTP'}), 401
        
        # Check if OTP expired (10 minutes)
        now = datetime.now(timezone.utc)
        created_at = otp_record.created_at
        if created_at and created_at.tzinfo is None:
             created_at = created_at.replace(tzinfo=timezone.utc)
        
        if now - created_at > timedelta(minutes=10):
            return jsonify({'success': False, 'message': 'OTP expired'}), 401
        
        # Mark OTP as used
        otp_record.is_used = True
        session.commit()
        
        # Get user
        user = session.query(User).filter_by(email=email).first()
        
        if not user:
            return jsonify({'success': False, 'message': 'User not found'}), 404
        
        # Return a temporary token for password reset (short expiry)
        reset_token = jwt.encode({
            'user_id': user.id,
            'email': user.email,
            'purpose': 'password_reset',
            'exp': datetime.now(timezone.utc) + timedelta(minutes=15)
        }, Config.SECRET_KEY, algorithm='HS256')
        
        return jsonify({
            'success': True,
            'message': 'OTP verified',
            'reset_token': reset_token
        }), 200
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    """Set new password after OTP verification"""
    data = request.get_json()
    reset_token = data.get('reset_token')
    new_password = data.get('new_password')
    confirm_password = data.get('confirm_password')
    
    if not reset_token or not new_password or not confirm_password:
        return jsonify({'success': False, 'message': 'Missing required fields'}), 400
    
    if new_password != confirm_password:
        return jsonify({'success': False, 'message': 'Passwords do not match'}), 400
    
    if len(new_password) < 8:
        return jsonify({'success': False, 'message': 'Password must be at least 8 characters'}), 400
    
    try:
        # Verify reset token
        payload = jwt.decode(reset_token, Config.SECRET_KEY, algorithms=['HS256'])
        
        if payload.get('purpose') != 'password_reset':
            return jsonify({'success': False, 'message': 'Invalid token'}), 401
        
        user_id = payload.get('user_id')
        
        session = Session()
        try:
            user = session.query(User).filter_by(id=user_id).first()
            
            if not user:
                return jsonify({'success': False, 'message': 'User not found'}), 404
            
            hashed_password = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt())
            user.password_hash = hashed_password.decode('utf-8')
            session.commit()
            
            return jsonify({'success': True, 'message': 'Password reset successfully'}), 200
        except Exception as e:
            session.rollback()
            return jsonify({'success': False, 'message': str(e)}), 500
        finally:
            session.close()
    except jwt.ExpiredSignatureError:
        return jsonify({'success': False, 'message': 'Reset token expired'}), 401
    except jwt.InvalidTokenError:
        return jsonify({'success': False, 'message': 'Invalid token'}), 401

@auth_bp.route('/login', methods=['POST'])
def login():
    """Legacy endpoint - redirects to login-password"""
    return login_with_password()