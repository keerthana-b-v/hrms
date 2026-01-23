
from db_config import Session
from models import User, Department, EmployeeProfile
from app import hash_password
from datetime import datetime, timezone

def seed_users():
    session = Session()
    try:
        # 1. Setup Department
        dept = session.query(Department).filter_by(name="Engineering").first()
        if not dept:
            dept = Department(name="Engineering")
            session.add(dept)
        
        hr_dept = session.query(Department).filter_by(name="Human Resources").first()
        if not hr_dept:
            hr_dept = Department(name="Human Resources")
            session.add(hr_dept)
            
        session.commit()

        # 2. Setup Employee (Fresh Start)
        emp_email = "employee@test.com"
        emp = session.query(User).filter_by(email=emp_email).first()
        if emp:
            session.delete(emp) # DELETE to ensure fresh submission state
            # Also need to delete profile if exists to be clean
            profile = session.query(EmployeeProfile).filter_by(user_id=emp.id).first()
            if profile: session.delete(profile)
            session.commit()
        
        print(f"Creating fresh employee {emp_email}")
        emp = User(
            full_name="Test Employee",
            email=emp_email,
            password_hash=hash_password("password123"),
            role="employee",
            department_id=dept.id,
            job_title="Developer",
            onboarding_status="pending"
        )
        session.add(emp)

        # 3. Setup HR User
        hr_email = "hr@test.com"
        hr = session.query(User).filter_by(email=hr_email).first()
        if not hr:
            print(f"Creating HR user {hr_email}")
            hr = User(
                full_name="Test HR",
                email=hr_email,
                password_hash=hash_password("password123"),
                role="hr",
                department_id=hr_dept.id,
                job_title="HR Manager",
                onboarding_status="completed"
            )
            session.add(hr)
        
        session.commit()
        print("Users seeded successfully.")
        
    except Exception as e:
        print(f"Error seeding: {e}")
        session.rollback()
    finally:
        session.close()

if __name__ == "__main__":
    seed_users()
