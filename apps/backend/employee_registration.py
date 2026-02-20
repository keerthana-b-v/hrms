from flask import Blueprint, request, jsonify
from db_config import Session
from models import (
    User, Department, JobTitle, Role
)
from datetime import datetime
import bcrypt
import random
import string
import base64


employee_bp = Blueprint('employee', __name__, url_prefix='/api/employee')

@employee_bp.route('/upload', methods=['POST'])
def upload_file():
    session = Session()
    try:
        file = request.files.get('file')
        if not file:
            return jsonify({'success': False, 'message': 'No file provided'}), 400
        
        # Validate file type
        allowed_extensions = {'pdf', 'docx', 'doc', 'jpg', 'jpeg', 'png'}
        filename = file.filename.lower()
        file_ext = filename.rsplit('.', 1)[-1] if '.' in filename else ''
        
        if file_ext not in allowed_extensions:
            return jsonify({'success': False, 'message': 'Invalid file type. Only PDF, DOCX, JPG allowed'}), 400
        
        # Check file size (max 5MB)
        max_size_mb = 5
        file_size_mb = len(file.read()) / (1024 * 1024)
        file.seek(0)
        
        if file_size_mb > max_size_mb:
            return jsonify({'success': False, 'message': f'File exceeds {max_size_mb}MB limit'}), 400
        
        # Read file as binary and encode to base64
        file_data = file.read()
        file_base64 = base64.b64encode(file_data).decode('utf-8')
        
        return jsonify({
            'success': True,
            'file_base64': file_base64,
            'filename': filename,
            'message': 'File uploaded successfully'
        }), 200
    except Exception as e:
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@employee_bp.route('/departments', methods=['GET'])
def get_departments():
    session = Session()
    try:
        departments = session.query(Department).all()
        return jsonify({
            'success': True,
            'data': [{'id': d.id, 'name': d.name} for d in departments]
        }), 200
    except Exception as e:
        print(f"[v0] Error fetching departments: {str(e)}")
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@employee_bp.route('/job-titles', methods=['GET'])
def get_job_titles():
    department_id = request.args.get('department_id')
    session = Session()
    try:
        query = session.query(JobTitle)
        if department_id:
            try:
                department_id = int(department_id)
                query = query.filter(JobTitle.department_id == department_id)
            except ValueError:
                return jsonify({'success': False, 'message': 'Invalid department_id'}), 400
        
        job_titles = query.all()
        return jsonify({
            'success': True,
            'data': [{'id': jt.id, 'name': jt.name} for jt in job_titles]
        }), 200
    except Exception as e:
        print(f"[v0] Error fetching job titles: {str(e)}")
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@employee_bp.route('/managers', methods=['GET'])
def get_managers():
    department_id = request.args.get('department_id')
    session = Session()
    try:
        query = session.query(User).filter(
            (User.role == 'hr') | (User.role == 'admin') | (User.role == 'manager')
        )

        if department_id:
            try:
                department_id = int(department_id)
                query = query.filter(User.department_id == department_id)
            except ValueError:
                return jsonify({'success': False, 'message': 'Invalid department_id'}), 400

        managers = query.all()

        # Build response with manager names
        data = []
        for m in managers:
            basic_info = session.query(EmployeeBasicInfo).filter_by(user_id=m.id).first()
            name = f"{basic_info.first_name} {basic_info.last_name}" if basic_info else m.email
            data.append({'id': m.id, 'email': m.email, 'name': name})

        return jsonify({'success': True, 'data': data}), 200
    except Exception as e:
        print(f"[v0] Error fetching managers: {str(e)}")
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()

@employee_bp.route('/register', methods=['POST'])
def register_employee():
    session = Session()
    try:
        data = request.json
        
        # Check if user already exists
        existing_user = session.query(User).filter_by(email=data['work_email']).first()
        if existing_user:
            return jsonify({'success': False, 'message': 'Email already exists'}), 400
        
        # Create user account
        user = User(
            email=data['work_email'],
            # role='employee', # Deprecated
            department_id=data.get('department_id'),
            is_verified=False
        )
        # Determine Role
        requested_role = data.get('role', 'employee').strip().lower()
        if requested_role not in ['employee', 'hr_intern']:
             requested_role = 'employee' # Force safe default

        target_role = session.query(Role).filter_by(name=requested_role).first()
        if not target_role:
             target_role = Role(name=requested_role)
             session.add(target_role)
        
        user.roles.append(target_role)
        
        temp_password = data.get('temp_password', ''.join(random.choices(string.ascii_letters + string.digits, k=10)))
        user.set_password(temp_password)
        session.add(user)
        session.flush()
        
        # Save basic info
        basic_info = EmployeeBasicInfo(
            user_id=user.id,
            aadhaar_number=data['aadhaar_number'],
            first_name=data['first_name'],
            last_name=data['last_name'],
            gender=data['gender'],
            date_of_birth=datetime.strptime(data['date_of_birth'], '%Y-%m-%d').date(),
            blood_group=data['blood_group'],
            nationality=data['nationality'],
            marital_status=data['marital_status'],
            personal_phone_countrycode=data['personal_phone_countrycode'],
            personal_phone=data['personal_phone'],
            personal_email=data['personal_email'],
            emergency_contact_name=data['emergency_contact_name'],
            emergency_contact_relation=data['emergency_contact_relation'],
            emergency_contact_phone=data['emergency_contact_phone'],
            address_line1=data['address_line1'],
            address_line2=data.get('address_line2'),
            city=data['city'],
            state_province=data['state_province'],
            zip_code=data['zip_code'],
            country=data['country'],
            current_address_line1=data['current_address_line1'],
            current_address_line2=data.get('current_address_line2'),
            current_city=data['current_city'],
            current_state_province=data['current_state_province'],
            current_zip_code=data['current_zip_code'],
            current_country=data['current_country'],
            photo_base64=data.get('photo_base64')
        )
        session.add(basic_info)
        
        # Save professional info
        prof_info = EmployeeProfessionalInfo(
            user_id=user.id,
            job_title=data['job_title'],
            employee_id=data.get('employee_id'),
            department_id=data['department_id'],
            manager_user_id=data.get('manager_user_id'),
            employment_type=data.get('employment_type'),
            job_grade_level=data.get('job_grade_level'),
            work_location=data['work_location'],
            work_email=data['work_email'],
            work_phone_countrycode=data['work_phone_countrycode'],
            work_phone=data['work_phone'],
            work_phone_extension=data['work_phone_extension'],
            date_of_joining=datetime.strptime(data['date_of_joining'], '%Y-%m-%d').date(),
            employment_status=data.get('employment_status', 'Active'),
            probation_start=datetime.strptime(data['probation_start'], '%Y-%m-%d').date() if data.get('probation_start') else None,
            probation_end=datetime.strptime(data['probation_end'], '%Y-%m-%d').date() if data.get('probation_end') else None
        )
        session.add(prof_info)
        
        if data.get('id_proof'):
            id_proof_doc = EmployeeDocument(
                user_id=user.id,
                document_type='ID Proof',
                file_base64=data['id_proof'].get('base64') if isinstance(data['id_proof'], dict) else data['id_proof']
            )
            session.add(id_proof_doc)
        
        if data.get('resume'):
            resume_doc = EmployeeDocument(
                user_id=user.id,
                document_type='Resume',
                file_base64=data['resume'].get('base64') if isinstance(data['resume'], dict) else data['resume']
            )
            session.add(resume_doc)
        
        # Save employment history
        if data.get('employment_history'):
            for history in data['employment_history']:
                emp_history = EmployeeEmploymentHistory(
                    user_id=user.id,
                    previous_employer=history.get('previous_employer'),
                    start_date=datetime.strptime(history['start_date'], '%Y-%m-%d').date() if history.get('start_date') else None,
                    end_date=datetime.strptime(history['end_date'], '%Y-%m-%d').date() if history.get('end_date') else None,
                    position_held=history.get('position_held'),
                    reason_for_leaving=history.get('reason_for_leaving'),
                    previous_company_letter=history.get('previous_company_letter'),
                    previous_offer_letter=history.get('previous_offer_letter'),
                    previous_salary=history.get('previous_salary'),
                    reference_contact_name=history.get('reference_contact_name'),
                    reference_contact_phone=history.get('reference_contact_phone'),
                    notes=history.get('notes')
                )
                session.add(emp_history)
        
        # Save additional documents from Step 4
        if data.get('documents'):
            for doc in data['documents']:
                document = EmployeeDocument(
                    user_id=user.id,
                    document_type=doc.get('document_type'),
                    file_base64=doc.get('file_base64'),
                    expiry_date=datetime.strptime(doc['expiry_date'], '%Y-%m-%d').date() if doc.get('expiry_date') else None
                )
                session.add(document)
        
        session.commit()
        return jsonify({
            'success': True,
            'message': 'Employee registered successfully',
            'user_id': user.id,
            'temp_password': temp_password
        }), 201
    except Exception as e:
        session.rollback()
        return jsonify({'success': False, 'message': str(e)}), 500
    finally:
        session.close()
