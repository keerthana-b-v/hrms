
from db_config import Session
from models import User, Department, JobTitle, EmployeeProfile, EmployeeDocument, Notification, Role
from app import hash_password

def seed_users():
    session = Session()
    try:
        # Ensure distinct department exists
        dept = session.query(Department).filter_by(name="Engineering").first()
        if not dept:
            dept = Department(name="Engineering")
            session.add(dept)
            session.commit()
            
        # Ensure Job Title exists
        tester_title = session.query(JobTitle).filter_by(name="Tester").first()
        if not tester_title:
            tester_title = JobTitle(name="Tester", department_id=dept.id)
            session.add(tester_title)
            session.commit()

        # Ensure Roles exist
        for r_name in ["admin", "hr", "employee", "manager", "hr_intern"]:
            if not session.query(Role).filter_by(name=r_name).first():
                session.add(Role(name=r_name))
        session.commit()
            
        users_to_seed = [
            {
                "email": "employee@test.com",
                "role": "employee",
                "full_name": "E2E Employee",
                "password": "password123"
            },
            {
                "email": "hr@test.com",
                "role": "hr",
                "full_name": "E2E HR",
                "password": "password123"
            }
        ]

        for u in users_to_seed:
            user = session.query(User).filter_by(email=u["email"]).first()
            if user:
                print(f"Updating existing user {u['email']}")
                user.password_hash = hash_password(u["password"])
                # user.role = u["role"] # Deprecated
                user.department_id = dept.id
                user.full_name = u["full_name"]
                user.onboarding_status = "pending" if u["role"] == "employee" else "approved"
                # Update job title
                user.job_title = tester_title
                
                # Update role
                user.roles = [] # Clear existing
                role_obj = session.query(Role).filter_by(name=u["role"]).first()
                if role_obj: user.roles.append(role_obj)

            else:
                print(f"Creating new user {u['email']}")
                user = User(
                    full_name=u["full_name"],
                    email=u["email"],
                    password_hash=hash_password(u["password"]),
                    # role=u["role"], # Deprecated
                    department_id=dept.id,
                    job_title=tester_title,
                    onboarding_status="pending" if u["role"] == "employee" else "approved"
                )
                session.add(user)
                # Assign role
                role_obj = session.query(Role).filter_by(name=u["role"]).first()
                if role_obj: user.roles.append(role_obj)
            
            # Flush to get user.id for new users
            session.flush()

            # --- CRITICAL: Reset Onboarding Related Data ---
            if u["role"] == "employee":
                # Clear Profile
                profile = session.query(EmployeeProfile).filter_by(user_id=user.id).first()
                if profile:
                    print(f"Resetting existing profile for {u['email']}")
                    profile.profile_status = 'draft'
                    profile.onboarding_data = None
                    profile.hr_comments = None
                else:
                    print(f"Creating fresh profile for {u['email']}")
                    profile = EmployeeProfile(user_id=user.id, profile_status='draft')
                    session.add(profile)
                
                # Clear Documents
                session.query(EmployeeDocument).filter_by(user_id=user.id).delete()
                
                # Clear Notifications
                session.query(Notification).filter_by(user_id=user.id).delete()

        session.commit()
        print("Users and Onboarding profiles reset successfully.")
    except Exception as e:
        print(f"Error seeding users: {e}")
        session.rollback()
    finally:
        session.close()

if __name__ == "__main__":
    seed_users()
