import sqlite3
from contextlib import contextmanager
from app.config import get_config

config = get_config()


@contextmanager
def get_db_connection():
    conn = sqlite3.connect(config.DATABASE_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    with get_db_connection() as conn:
        cursor = conn.cursor()
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS books (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                author TEXT NOT NULL,
                isbn TEXT UNIQUE NOT NULL,
                publisher TEXT,
                publish_date TEXT,
                category TEXT,
                total_count INTEGER NOT NULL,
                available_count INTEGER NOT NULL,
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                student_id TEXT UNIQUE NOT NULL,
                contact TEXT,
                user_type TEXT NOT NULL CHECK (user_type IN ('student', 'teacher')),
                created_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS borrow_rules (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_type TEXT NOT NULL CHECK (user_type IN ('student', 'teacher')),
                max_days INTEGER NOT NULL,
                max_count INTEGER NOT NULL
            )
        ''')
        
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS borrow_records (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                book_id INTEGER NOT NULL,
                borrow_date TEXT NOT NULL,
                due_date TEXT NOT NULL,
                return_date TEXT,
                status TEXT NOT NULL DEFAULT 'borrowed' CHECK (status IN ('borrowed', 'returned', 'overdue')),
                FOREIGN KEY (user_id) REFERENCES users (id),
                FOREIGN KEY (book_id) REFERENCES books (id)
            )
        ''')
        
        cursor.execute('SELECT COUNT(*) FROM borrow_rules')
        if cursor.fetchone()[0] == 0:
            cursor.execute(
                'INSERT INTO borrow_rules (user_type, max_days, max_count) VALUES (?, ?, ?)',
                ('student', 30, 5)
            )
            cursor.execute(
                'INSERT INTO borrow_rules (user_type, max_days, max_count) VALUES (?, ?, ?)',
                ('teacher', 60, 10)
            )
