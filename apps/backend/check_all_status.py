
from db_config import Session
from models import User, EmployeeProfile
import json

def check_all():
    session = Session()
    try:
        profiles = session.query(EmployeeProfile).all()
        print(f"--- Found {len(profiles)} profiles ---")
        for p in profiles:
            u = session.query(User).get(p.user_id)
            name = u.full_name if u else "Unknown"
            print(f"User: {name} (ID: {p.user_id}) | Status: {p.profile_status}")
            print(f"Comments: {p.hr_comments}")
            print("-" * 20)
                
    except Exception as e:
        print(f"Error: {e}")
    finally:
        session.close()

if __name__ == "__main__":
    check_all()
