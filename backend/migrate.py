import sqlite3
import os

db_path = 'ai_qa.db'

def migrate():
    if not os.path.exists(db_path):
        print(f"Error: {db_path} not found.")
        return

    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()

    try:
        # Check if columns already exist
        cursor.execute("PRAGMA table_info(agents)")
        columns = [col[1] for col in cursor.fetchall()]
        
        if 'status' not in columns:
            print("Adding 'status' column...")
            cursor.execute("ALTER TABLE agents ADD COLUMN status TEXT DEFAULT 'offline'")
        
        if 'last_active' not in columns:
            print("Adding 'last_active' column...")
            cursor.execute("ALTER TABLE agents ADD COLUMN last_active TEXT")
            
        if 'avatar_color' not in columns:
            print("Adding 'avatar_color' column...")
            cursor.execute("ALTER TABLE agents ADD COLUMN avatar_color TEXT DEFAULT 'bg-accent'")
            
        conn.commit()
        print("Migration completed successfully.")
    except Exception as e:
        print(f"Migration failed: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    migrate()
