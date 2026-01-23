
from db_config import Session
from models import User, Department, EmployeeProfile, EmployeeDocument, Notification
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
                user.role = u["role"]
                user.department_id = dept.id
                user.full_name = u["full_name"]
                user.onboarding_status = "pending" if u["role"] == "employee" else "approved"
            else:
                print(f"Creating new user {u['email']}")
                user = User(
                    full_name=u["full_name"],
                    email=u["email"],
                    password_hash=hash_password(u["password"]),
                    role=u["role"],
                    department_id=dept.id,
                    job_title="Tester",
                    onboarding_status="pending" if u["role"] == "employee" else "approved"
                )
                session.add(user)
            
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
