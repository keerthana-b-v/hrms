
from sqlalchemy import create_engine, text
import os

def create_fresh_db():
    print("🚀 Attempting to create a fresh database 'hrms_v2'...")
    
    # Connect to existing DB 'hrms' to create new one
    db_url = "postgresql+psycopg://hrms_user:12345@localhost:5432/hrms"
    
    try:
        engine = create_engine(db_url, isolation_level="AUTOCOMMIT")
        with engine.connect() as conn:
            # Check if hrms_v2 exists
            result = conn.execute(text("SELECT 1 FROM pg_database WHERE datname = 'hrms_v2'"))
            if result.fetchone():
                print("⚠ Database 'hrms_v2' already exists. We will use it.")
            else:
                conn.execute(text("CREATE DATABASE hrms_v2 OWNER hrms_user"))
                print("✔ Created database 'hrms_v2' successfully.")
                
        # Update .env file
        env_path = ".env"
        with open(env_path, "r") as f:
            lines = f.readlines()
        
        new_lines = []
        for line in lines:
            if "DATABASE_URL=" in line and "hrms_v2" not in line:
                # Update URL
                new_lines.append("DATABASE_URL=postgresql+psycopg://hrms_user:12345@localhost:5432/hrms_v2\n")
            else:
                new_lines.append(line)
        
        with open(env_path, "w") as f:
            f.writelines(new_lines)
            
        print("✔ Updated .env to use 'hrms_v2'.")
        return True

    except Exception as e:
        print(f"❌ Failed to create database: {e}")
        return False

if __name__ == "__main__":
    if create_fresh_db():
        print("\n🚀 Now running reset_and_seed_db.py on NEW database...")
        import subprocess
        import sys
        
        # Determine the python executable
        python_exe = sys.executable
        script_path = "reset_and_seed_db.py"
        
        try:
            subprocess.check_call([python_exe, script_path])
        except subprocess.CalledProcessError as e:
            print(f"❌ Failed to run {script_path}: {e}")
