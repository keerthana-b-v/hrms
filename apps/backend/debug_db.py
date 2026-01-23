
from db_config import engine, Base, Session
from models import Department, User, JobTitle, EmployeeProfile, EmployeeDocument
from sqlalchemy import text
import sys

def check_and_fix_db():
    print("Checking database schema...")
    connection = engine.connect()
    try:
        # Check if tables exist by querying information_schema (sqlite doesn't have it same way, but let's assume postgres or simple select)
        # Better: use engine.dialect.has_table(connection, "users") - but sqlalchemy version dependent.
        
        # Simple test: Try to select from tables.
        
        # 1. Check EmployeeProfile
        try:
            connection.execute(text("SELECT 1 FROM employee_profiles LIMIT 1"))
            print("Table 'employee_profiles' exists.")
        except Exception as e:
            print("Table 'employee_profiles' might be missing. Attempting to create...")
            Base.metadata.create_all(bind=engine)
            print("Created missing tables.")
        
        # 2. Check EmployeeDocument
        try:
            connection.execute(text("SELECT 1 FROM employee_documents LIMIT 1"))
            print("Table 'employee_documents' exists.")
        except:
             print("Table 'employee_documents' might be missing.")
             # Create all should have handled it above if it was missing completely
        
        # 3. Check User.onboarding_status
        # For Postgres/SQLite specific column check.
        # We'll just try to select the column.
        try:
            connection.execute(text("SELECT onboarding_status FROM users LIMIT 1"))
            print("Column 'onboarding_status' exists in 'users'.")
        except Exception as e:
            print("Column 'onboarding_status' missing in 'users'. Adding it...")
            # Detect DB type (simplified) or just try generic ADD COLUMN
            try:
                connection.execute(text("ALTER TABLE users ADD COLUMN onboarding_status VARCHAR(20) DEFAULT 'pending'"))
                connection.commit()
                print("Added 'onboarding_status' column.")
            except Exception as e2:
                 print(f"Failed to add column: {e2}")

        # 4. Check User.department_id (just in case)
        try:
            connection.execute(text("SELECT department_id FROM users LIMIT 1"))
        except:
             print("Column 'department_id' missing in 'users'. Adding it...")
             try:
                connection.execute(text("ALTER TABLE users ADD COLUMN department_id INTEGER REFERENCES departments(id)"))
                connection.commit()
             except:
                pass


    except Exception as e:
        print(f"Error checking DB: {e}")
    finally:
        connection.close()
        print("Done.")

if __name__ == "__main__":
    check_and_fix_db()
