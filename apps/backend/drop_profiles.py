
from db_config import engine
from sqlalchemy import text

def drop_tables():
    with engine.connect() as conn:
        try:
            conn.execute(text("DROP TABLE employee_profiles CASCADE;"))
            conn.commit()
            print("Successfully dropped employee_profiles.")
        except Exception as e:
            print(f"Error dropping: {e}")

if __name__ == "__main__":
    drop_tables()
