from flask import Flask, request, jsonify
from db_config import SessionLocal  # Assuming you have this in db_config
from models import User, Department, JobTitle
from sqlalchemy.orm import joinedload
import bcrypt

app = Flask(__name__)

# --- GET ALL DEPARTMENTS ---
@app.route('/api/departments', methods=['GET'])
def get_departments():
    db = SessionLocal()
    departments = db.query(Department).all()
    db.close()
    return jsonify([{"id": d.id, "name": d.name} for d in departments])

# --- GET JOB TITLES (Optionally by Department) ---
@app.route('/api/job-titles', methods=['GET'])
def get_job_titles():
    dept_id = request.args.get('department_id')
    db = SessionLocal()
    query = db.query(JobTitle)
    if dept_id:
        query = query.filter(JobTitle.department_id == dept_id)
    titles = query.all()
    db.close()
    return jsonify([{"id": t.id, "name": t.name, "department_id": t.department_id} for t in titles])

# --- GET ALL EMPLOYEES ---
@app.route('/api/employees', methods=['GET'])
def get_employees():
    db = SessionLocal()
    # Join with Department to get the name
    users = db.query(User).options(joinedload(User.department_id)).all()
    
    employee_list = []
    for u in users:
        # Fetch department name manually if not using relationships in model.py
        dept = db.query(Department).filter(Department.id == u.department_id).first()
        employee_list.append({
            "id": u.id,
            "full_name": u.full_name,
            "email": u.email,
            "job_title": u.job_title,
            "department": dept.name if dept else "N/A",
            "status": "Active" if u.is_verified else "Pending",
            "created_at": u.created_at.strftime("%Y-%m-%d %H:%M")
        })
    db.close()
    return jsonify(employee_list)

# --- REGISTER NEW EMPLOYEE ---
@app.route('/api/register-employee', methods=['POST'])
def register_employee():
    data = request.json
    db = SessionLocal()
    
    try:
        new_user = User(
            full_name=data['full_name'],
            email=data['email'],
            job_title=data['job_title'],
            department_id=data['department_id'],
            role="employee", # Default role
            is_verified=True, # Auto-verify for HR-added employees
            created_at=data['joining_date'] # Using the date from picker
        )
        new_user.set_password(data['password']) # Using model's helper
        
        db.add(new_user)
        db.commit()
        return jsonify({"message": "Employee registered successfully", "success": True}), 201
    except Exception as e:
        db.rollback()
        return jsonify({"message": str(e), "success": False}), 400
    finally:
        db.close()

if __name__ == '__main__':
    app.run(debug=True)