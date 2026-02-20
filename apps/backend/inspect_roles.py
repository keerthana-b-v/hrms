from db_config import Session
from models import Role

session = Session()
try:
    roles = session.query(Role).all()
    print("Available Roles in Database:")
    for role in roles:
        print(f"ID: {role.id} | Name: {role.name}")
except Exception as e:
    print(f"Error: {e}")
finally:
    session.close()
