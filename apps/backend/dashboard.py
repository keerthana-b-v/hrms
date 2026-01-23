from flask import Blueprint, request, jsonify
from db_config import Session
from models import User, Department
from user import token_required

dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/dashboard')

@dashboard_bp.route('', methods=['GET'])
@token_required
def get_dashboard(current_user):
    """Get dashboard data"""
    department_id = request.args.get('department_id', type=int)
    
    session = Session()
    try:
        if current_user['role'] == 'Employee':
            # Employees only see their own department
            employee = session.query(User).filter_by(id=current_user['user_id']).first()
            if not employee:
                return jsonify({'success': False, 'message': 'User not found'}), 404
            
            total_employees = session.query(User).filter_by(
                department_id=employee.department_id,
                role='Employee'
            ).count()
        else:
            # Admin/HR can see specific department or all
            if department_id:
                total_employees = session.query(User).filter_by(
                    department_id=department_id,
                    role='Employee'
                ).count()
            else:
                total_employees = session.query(User).filter_by(role='Employee').count()
        
        return jsonify({
            'success': True,
            'totalEmployees': total_employees,
            'role': current_user['role']
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@dashboard_bp.route('/employee', methods=['GET'])
@token_required
def get_employee_dashboard(current_user):
    """Get employee dashboard"""
    session = Session()
    try:
        employee = session.query(User).filter_by(id=current_user['user_id']).first()
        
        if not employee:
            return jsonify({'success': False, 'message': 'User not found'}), 404
        
        department = session.query(Department).filter_by(id=employee.department_id).first()
        
        return jsonify({
            'success': True,
            'employee': {
                'email': employee.email,
                'role': employee.role,
                'department': department.name if department else 'N/A'
            }
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()
