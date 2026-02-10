import sqlite3
import os

db_path = "ai_qa.db"

if os.path.exists(db_path):
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Check if audio_url already exists
        cursor.execute("PRAGMA table_info(sessions)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if "audio_url" not in columns:
            print("Adding 'audio_url' column to 'sessions' table...")
            cursor.execute("ALTER TABLE sessions ADD COLUMN audio_url TEXT")
            conn.commit()
            print("Successfully added 'audio_url' column.")
        else:
            print("'audio_url' column already exists.")
            
        conn.close()
    except Exception as e:
        print(f"Error during migration: {e}")
else:
    print(f"Database file NOT found at {db_path}")
