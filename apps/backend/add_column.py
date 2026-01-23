
from db_config import engine
from sqlalchemy import text

def add_column():
    with engine.connect() as conn:
        try:
            conn.execute(text("ALTER TABLE employee_documents ADD COLUMN file_data TEXT;"))
            conn.commit()
            print("Successfully added file_data column.")
        except Exception as e:
            print(f"Error (might already exist): {e}")

if __name__ == "__main__":
    add_column()
