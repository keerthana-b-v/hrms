
from db_config import engine
from sqlalchemy import text

def add_json_col():
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE employee_profiles ADD COLUMN onboarding_data TEXT;"))
            conn.commit()
            print("Successfully added onboarding_data column.")
        except Exception as e:
            print(f"Error (might exist): {e}")

if __name__ == "__main__":
    add_json_col()
