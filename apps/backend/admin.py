from flask import Blueprint, request, jsonify
from db_config import Session
from models import Department, JobTitle, User, Holiday
from user import token_required
from functools import wraps
import csv
import io
from datetime import datetime

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')

def admin_required(f):
    @wraps(f)
    def decorated(current_user, *args, **kwargs):
        if current_user.get('access_level', 1) < 3:
            return jsonify({'message': 'Unauthorized - Admin access required'}), 403
        return f(current_user, *args, **kwargs)
    return decorated

@admin_bp.route('/departments', methods=['POST'])
@token_required
@admin_required
def create_department(current_user):
    data = request.json
    name = data.get('name')
    if not name:
        return jsonify({'success': False, 'message': 'Name is required'}), 400
    
    session = Session()
    try:
        new_dept = Department(name=name)
        session.add(new_dept)
        session.commit()
        return jsonify({'success': True, 'department': {'id': new_dept.id, 'name': new_dept.name}}), 201
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@admin_bp.route('/departments/<int:dept_id>', methods=['PATCH'])
@token_required
@admin_required
def update_department(current_user, dept_id):
    data = request.json
    name = data.get('name')
    if not name:
        return jsonify({'success': False, 'message': 'Name is required'}), 400
    
    session = Session()
    try:
        dept = session.query(Department).get(dept_id)
        if not dept:
            return jsonify({'success': False, 'message': 'Department not found'}), 404
        dept.name = name
        session.commit()
        return jsonify({'success': True, 'message': 'Department updated'}), 200
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@admin_bp.route('/departments/<int:dept_id>', methods=['DELETE'])
@token_required
@admin_required
def delete_department(current_user, dept_id):
    session = Session()
    try:
        dept = session.query(Department).get(dept_id)
        if not dept:
            return jsonify({'success': False, 'message': 'Department not found'}), 404
        
        # Check if users are assigned
        user_count = session.query(User).filter_by(department_id=dept_id).count()
        if user_count > 0:
            return jsonify({'success': False, 'message': 'Cannot delete department with assigned users'}), 400
            
        # Delete associated job titles first or let it fail if constrained? 
        # Better to check if job titles are in use.
        session.query(JobTitle).filter_by(department_id=dept_id).delete()

        session.delete(dept)
        session.commit()
        return jsonify({'success': True, 'message': 'Department deleted'}), 200
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@admin_bp.route('/job-titles', methods=['POST'])
@token_required
@admin_required
def create_job_title(current_user):
    data = request.json
    name = data.get('name')
    dept_id = data.get('department_id')
    if not name or not dept_id:
        return jsonify({'success': False, 'message': 'Name and department_id are required'}), 400
    
    session = Session()
    try:
        new_title = JobTitle(name=name, department_id=dept_id)
        session.add(new_title)
        session.commit()
        return jsonify({'success': True, 'job_title': {'id': new_title.id, 'name': new_title.name}}), 201
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@admin_bp.route('/job-titles/<int:title_id>', methods=['PATCH'])
@token_required
@admin_required
def update_job_title(current_user, title_id):
    data = request.json
    name = data.get('name')
    if not name:
        return jsonify({'success': False, 'message': 'Name is required'}), 400
    
    session = Session()
    try:
        title = session.query(JobTitle).get(title_id)
        if not title:
            return jsonify({'success': False, 'message': 'Job Title not found'}), 404
        title.name = name
        session.commit()
        return jsonify({'success': True, 'message': 'Job Title updated'}), 200
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@admin_bp.route('/job-titles/<int:title_id>', methods=['DELETE'])
@token_required
@admin_required
def delete_job_title(current_user, title_id):
    session = Session()
    try:
        title = session.query(JobTitle).get(title_id)
        if not title:
            return jsonify({'success': False, 'message': 'Job Title not found'}), 404
        
        # Check if users are assigned to this title
        user_count = session.query(User).filter_by(job_title_id=title_id).count()
        if user_count > 0:
            return jsonify({'success': False, 'message': 'Cannot delete job title assigned to active users'}), 400

        session.delete(title)
        session.commit()
        return jsonify({'success': True, 'message': 'Job Title deleted'}), 200
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@admin_bp.route('/system-logs', methods=['GET'])
@token_required
@admin_required
def get_system_logs(current_user):
    # Mock logs for now
    logs = [
        {"id": 101, "method": "POST", "endpoint": "/api/users/promote", "status_code": 200, "ip_address": "192.168.1.5", "timestamp": "2024-10-20T14:00:00"},
        {"id": 102, "method": "DELETE", "endpoint": "/api/departments/4", "status_code": 403, "ip_address": "10.0.0.42", "timestamp": "2024-10-20T14:05:22"},
        {"id": 103, "method": "GET", "endpoint": "/api/reports/financial", "status_code": 500, "ip_address": "192.168.1.10", "timestamp": "2024-10-20T14:10:45"},
        {"id": 104, "method": "LOGIN", "endpoint": "/api/auth/login", "status_code": 200, "ip_address": "192.168.1.8", "timestamp": "2024-10-20T14:15:30"},
    ]
    return jsonify({'success': True, 'logs': logs}), 200

@admin_bp.route('/holidays/upload', methods=['POST'])
@token_required
@admin_required
def upload_holidays(current_user):
    if 'file' not in request.files:
        return jsonify({'success': False, 'message': 'No file uploaded'}), 400
    
    file = request.files['file']
    if not file.filename.endswith('.csv'):
        return jsonify({'success': False, 'message': 'Please upload a CSV file'}), 400

    session = Session()
    try:
        # Read the file
        stream = io.StringIO(file.stream.read().decode("UTF8"), newline=None)
        csv_input = csv.DictReader(stream)

        count = 0
        skipped = 0
        for row in csv_input:
            # Check for required columns
            if not row.get('Date') or not row.get('Holiday Name'):
                continue

            try:
                # Handle different date formats or just expect YYYY-MM-DD
                holiday_date = datetime.strptime(row['Date'], '%Y-%m-%d').date()
            except ValueError:
                skipped += 1
                continue

            # Check if holiday exists for that date to avoid duplicates
            existing = session.query(Holiday).filter_by(date=holiday_date).first()
            
            if not existing:
                new_h = Holiday(
                    date=holiday_date,
                    name=row['Holiday Name'],
                    holiday_type=row.get('Holiday Type', 'Fixed'),
                    description=row.get('Description', '')
                )
                session.add(new_h)
                count += 1
            else:
                skipped += 1
        
        session.commit()
        return jsonify({
            'success': True, 
            'message': f'Successfully imported {count} holidays! (Skipped {skipped} duplicates or invalid entries)'
        }), 201
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': f'Error: {str(e)}'}), 500
    finally:
        session.close()

@admin_bp.route('/holidays', methods=['POST'])
@token_required
@admin_required
def add_manual_holiday(current_user):
    data = request.json
    session = Session()
    try:
        new_holiday = Holiday(
            name=data['name'],
            date=datetime.strptime(data['date'], '%Y-%m-%d').date(),
            holiday_type=data.get('holiday_type', 'Fixed'),
            description=data.get('description', '')
        )
        session.add(new_holiday)
        session.commit()
        return jsonify({'success': True, 'message': 'Holiday added successfully'}), 201
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@admin_bp.route('/holidays', methods=['GET'])
@token_required
@admin_required
def get_admin_holidays(current_user):
    """GET version for admin to view/manage holidays"""
    session = Session()
    try:
        holidays = session.query(Holiday).order_by(Holiday.date.asc()).all()
        return jsonify({
            'success': True, 
            'holidays': [{
                'id': h.id,
                'date': h.date.isoformat(),
                'name': h.name,
                'type': h.holiday_type,
                'description': h.description
            } for h in holidays]
        }), 200
    finally:
        session.close()

@admin_bp.route('/holidays/<int:holiday_id>', methods=['PATCH'])
@token_required
@admin_required
def update_holiday(current_user, holiday_id):
    data = request.json
    session = Session()
    try:
        holiday = session.query(Holiday).get(holiday_id)
        if not holiday:
            return jsonify({'success': False, 'message': 'Holiday not found'}), 404
        
        if 'name' in data: holiday.name = data['name']
        if 'date' in data: holiday.date = datetime.strptime(data['date'], '%Y-%m-%d').date()
        if 'holiday_type' in data: holiday.holiday_type = data['holiday_type']
        if 'description' in data: holiday.description = data['description']
        
        session.commit()
        return jsonify({'success': True, 'message': 'Holiday updated successfully'}), 200
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@admin_bp.route('/holidays/<int:holiday_id>', methods=['DELETE'])
@token_required
@admin_required
def delete_holiday(current_user, holiday_id):
    session = Session()
    try:
        holiday = session.query(Holiday).get(holiday_id)
        if not holiday:
            return jsonify({'success': False, 'message': 'Holiday not found'}), 404
        
        session.delete(holiday)
        session.commit()
        return jsonify({'success': True, 'message': 'Holiday deleted successfully'}), 200
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()
