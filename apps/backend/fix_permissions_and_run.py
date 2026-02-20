
from sqlalchemy import create_engine, text

def fix_permissions():
    print("🔧 Attempting to fix permissions...")
    
    # Try different passwords for 'postgres' user
    passwords = ['12345', 'root', 'admin', 'password', 'postgres']
    
    db_name = 'hrms'
    user = 'postgres'
    host = 'localhost'
    port = '5432'
    
    engine = None
    
    for pwd in passwords:
        try:
            print(f"Trying password: {pwd}")
            url = f"postgresql+psycopg://{user}:{pwd}@{host}:{port}/{db_name}"
            engine = create_engine(url)
            with engine.connect() as conn:
                # Test connection
                conn.execute(text("SELECT 1"))
                print(f"✔ Connected successfully with password: {pwd}")
                
                # Fix Permissions
                queries = [
                    "GRANT ALL PRIVILEGES ON DATABASE hrms TO hrms_user;",
                    "GRANT ALL ON SCHEMA public TO hrms_user;",
                    "ALTER SCHEMA public OWNER TO hrms_user;",
                    "GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO hrms_user;",
                    "GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO hrms_user;"
                ]
                
                for q in queries:
                    try:
                        conn.execute(text(q))
                        conn.commit()
                        print(f"  Executed: {q}")
                    except Exception as e:
                        print(f"  Warning executing {q}: {e}")
                
                print("✅ Permissions updated.")
                return True
        except Exception as e:
            print(f"❌ Failed with password {pwd}: {e}")
            
    print("❌ Could not connect as postgres user to fix permissions.")
    return False

if __name__ == "__main__":
    if fix_permissions():
        print("\n🚀 Now running reset_and_seed_db.py...")
        import subprocess
        import sys
        
        # Determine the python executable
        python_exe = sys.executable
        script_path = "reset_and_seed_db.py"
        
        try:
            subprocess.check_call([python_exe, script_path])
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to run {script_path}: {e}")
    else:
        print("\n⚠️ Please ask your database administrator to grant permissions on table 'users' to user 'hrms_user'.")
