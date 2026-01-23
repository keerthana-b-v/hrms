from sqlalchemy import create_engine, inspect
from config import Config

engine = create_engine(Config.SQLALCHEMY_DATABASE_URI)
inspector = inspect(engine)

print("Columns in employee_profiles:")
try:
    cols = inspector.get_columns('employee_profiles')
    if not cols:
        print("Table 'employee_profiles' not found or has no columns.")
    else:
        for col in inspector.get_columns('employee_profiles'):
            print(f"- {col['name']} ({col['type']})")
except Exception as e:
    print(f"Error inspecting table: {e}")
