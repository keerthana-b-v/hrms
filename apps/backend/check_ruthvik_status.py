
from db_config import Session
from models import User, EmployeeProfile
import json

def check_status():
    session = Session()
    try:
        # Find Ruthvik
        users = session.query(User).filter(User.full_name.ilike('%Ruthvik%')).all()
        if not users:
            print("No user found named Ruthvik")
            return

        for u in users:
            print(f"--- User: {u.full_name} (ID: {u.id}) ---")
            print(f"User Status: {u.onboarding_status}")
            
            profile = session.query(EmployeeProfile).filter_by(user_id=u.id).first()
            if profile:
                print(f"Profile Status: {profile.profile_status}")
                print(f"HR Comments: {profile.hr_comments}")
                
                # Try parsing
                try:
                    parsed = json.loads(profile.hr_comments)
                    print(f"Parsed JSON: {parsed}")
                    print(f"Rejected Sections: {parsed.get('sections')}")
                except:
                    print("HR Comments is NOT valid JSON (or empty)")
            else:
                print("No EmployeeProfile found")
                
    except Exception as e:
        print(f"Error: {e}")
    finally:
        session.close()

if __name__ == "__main__":
    check_status()
