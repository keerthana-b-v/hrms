from db_config import engine, Base, Session
from models import User, Department, JobTitle, Role, EmployeeProfile, EmployeeDocument, Notification, Attendance, OTPCode, LeaveRequest
from sqlalchemy import text
from app import hash_password
from datetime import datetime, date, time, timedelta

def init_db():
    print("🚀 Initializing Database with Robust Data & Tree Structure...")
    
    # 1. Drop constraints and tables to ensure clean slate
    with engine.connect() as conn:
        conn.execute(text("DROP TABLE IF EXISTS leave_requests CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS employee_documents CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS employee_profiles CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS notifications CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS attendance CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS otp_codes CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS user_roles CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS users CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS roles CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS job_titles CASCADE;"))
        conn.execute(text("DROP TABLE IF EXISTS departments CASCADE;"))
        conn.commit()
    print("✔ Cleaned existing tables.")

    # 2. Create all tables
    Base.metadata.create_all(engine)
    print("✔ Created new tables.")

    session = Session()
    try:
        # 3. Insert Departments
        print("Creating Departments...")
        depts_data = [
            (1, 'Human Resources'), (2, 'Information Technology'), (3, 'Sales & Marketing'),
            (4, 'Telecallers'), (5, 'Operations'), (6, 'Finance')
        ]
        dept_objs = {}
        for d_id, d_name in depts_data:
            d = Department(id=d_id, name=d_name)
            session.add(d)
            dept_objs[d_name] = d
        session.flush()

        # 4. Insert Job Titles
        print("Creating Job Titles...")
        titles_data = [
            (1, 'HR Manager', 1), (2, 'HR Assistant', 1), (3, 'System Administrator', 2),
            (4, 'Software Developer', 2), (5, 'IT Manager', 2), (6, 'Sales Executive', 3),
            (7, 'Finance Lead', 6)
        ]
        for t_id, t_name, dept_id in titles_data:
            session.add(JobTitle(id=t_id, name=t_name, department_id=dept_id))
        session.flush()

        # 5. Insert Roles
        print("Creating Roles...")
        roles = {}
        for r_name in ["admin", "hr", "employee", "manager", "hr_intern"]:
            role = Role(name=r_name)
            session.add(role)
            roles[r_name] = role
        session.flush()

        # 6. Insert Users (Tree Structure)
        print("Creating Multi-level Tree Structure...")
        
        # ROOT: Admin
        admin = User(full_name='System Admin', email='admin@hrms.com', password_hash=hash_password('password123'), job_title_id=3, department_id=2, is_verified=True, onboarding_status='completed', access_level=3)
        session.add(admin)
        session.flush()
        admin.roles.append(roles['admin'])

        # LEVEL 1: Heads
        hr_head = User(full_name='Sarah HR Head', email='hr@hrms.com', password_hash=hash_password('password123'), job_title_id=1, department_id=1, is_verified=True, onboarding_status='completed', access_level=3, manager_id=admin.id)
        it_manager = User(full_name='Mike Tech Manager', email='manager@hrms.com', password_hash=hash_password('password123'), job_title_id=5, department_id=2, is_verified=True, onboarding_status='completed', access_level=2, manager_id=admin.id)
        session.add_all([hr_head, it_manager])
        session.flush()
        hr_head.roles.extend([roles['hr'], roles['manager']])
        it_manager.roles.append(roles['manager'])

        # LEVEL 2: Staff under HR Head
        hr_intern = User(full_name='Arjun Intern', email='intern@hrms.com', password_hash=hash_password('password123'), job_title_id=2, department_id=1, is_verified=True, onboarding_status='completed', access_level=1, manager_id=hr_head.id)
        hr_exec = User(full_name='Priya Executive', email='priya@hrms.com', password_hash=hash_password('password123'), job_title_id=2, department_id=1, is_verified=True, onboarding_status='completed', access_level=1, manager_id=hr_head.id)
        
        # LEVEL 2: Staff under IT Manager
        dev1 = User(full_name='John Developer', email='employee@hrms.com', password_hash=hash_password('password123'), job_title_id=4, department_id=2, is_verified=True, onboarding_status='pending', access_level=1, manager_id=it_manager.id)
        dev2 = User(full_name='Emily Coder', email='emily@hrms.com', password_hash=hash_password('password123'), job_title_id=4, department_id=2, is_verified=True, onboarding_status='completed', access_level=1, manager_id=it_manager.id)
        dev3 = User(full_name='Robert SysDev', email='robert@hrms.com', password_hash=hash_password('password123'), job_title_id=4, department_id=2, is_verified=True, onboarding_status='completed', access_level=1, manager_id=it_manager.id)

        session.add_all([hr_intern, hr_exec, dev1, dev2, dev3])
        session.flush()
        hr_intern.roles.append(roles['hr_intern'])
        hr_exec.roles.append(roles['employee'])
        dev1.roles.append(roles['employee'])
        dev2.roles.append(roles['employee'])
        dev3.roles.append(roles['employee'])

        # 7. Attendance Data
        print("Seeding Attendance Records...")
        today = date.today()
        for i in range(5): # Last 5 days
            d = today - timedelta(days=i)
            # Add attendance for everyone
            for user in [admin, hr_head, it_manager, hr_exec, dev2, dev3]:
                session.add(Attendance(user_id=user.id, date=d, status='Present', check_in=time(9, 0), check_out=time(18, 0)))
        
        # 8. Leave Requests
        print("Seeding Leave Requests...")
        session.add(LeaveRequest(user_id=dev2.id, leave_type='Sick', start_date=today + timedelta(days=2), end_date=today + timedelta(days=3), reason='Flu', status='pending'))
        session.add(LeaveRequest(user_id=hr_exec.id, leave_type='Casual', start_date=today + timedelta(days=5), end_date=today + timedelta(days=5), reason='Personal work', status='approved'))

        session.commit()
        print("✅ Database Seeding Complete!")

    except Exception as e:
        print(f"❌ Error: {e}")
        session.rollback()
    finally:
        session.close()

if __name__ == "__main__":
    init_db()
