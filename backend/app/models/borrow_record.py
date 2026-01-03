import sqlite3
from app.utils import get_db_connection
from app.errors import NotFoundError


class BorrowRecord:
    @staticmethod
    def get_by_id(record_id):
        with get_db_connection() as conn:
            record = conn.execute('SELECT * FROM borrow_records WHERE id = ?', (record_id,)).fetchone()
            if not record:
                raise NotFoundError('借阅记录不存在')
            return dict(record)
    
    @staticmethod
    def get_current():
        with get_db_connection() as conn:
            records = conn.execute('''
                SELECT br.*, u.name, u.student_id, b.title, b.author, b.isbn
                FROM borrow_records br
                JOIN users u ON br.user_id = u.id
                JOIN books b ON br.book_id = b.id
                WHERE br.status = 'borrowed'
            ''').fetchall()
            return [dict(record) for record in records]
    
    @staticmethod
    def get_history():
        with get_db_connection() as conn:
            records = conn.execute('''
                SELECT br.*, u.name, u.student_id, b.title, b.author, b.isbn
                FROM borrow_records br
                JOIN users u ON br.user_id = u.id
                JOIN books b ON br.book_id = b.id
                WHERE br.status = 'returned'
            ''').fetchall()
            return [dict(record) for record in records]
    
    @staticmethod
    def get_overdue():
        with get_db_connection() as conn:
            records = conn.execute('''
                SELECT br.*, u.name, u.student_id, b.title, b.author, b.isbn
                FROM borrow_records br
                JOIN users u ON br.user_id = u.id
                JOIN books b ON br.book_id = b.id
                WHERE br.status = 'overdue'
            ''').fetchall()
            return [dict(record) for record in records]
    
    @staticmethod
    def create(user_id, book_id, borrow_date, due_date):
        with get_db_connection() as conn:
            cursor = conn.execute('''
                INSERT INTO borrow_records (user_id, book_id, borrow_date, due_date)
                VALUES (?, ?, ?, ?)
            ''', (user_id, book_id, borrow_date, due_date))
            return cursor.lastrowid
    
    @staticmethod
    def update_status(record_id, return_date, status):
        with get_db_connection() as conn:
            conn.execute('''
                UPDATE borrow_records
                SET return_date = ?, status = ?
                WHERE id = ?
            ''', (return_date, status, record_id))
    
    @staticmethod
    def update_due_date(record_id, due_date):
        with get_db_connection() as conn:
            conn.execute('''
                UPDATE borrow_records
                SET due_date = ?
                WHERE id = ?
            ''', (due_date, record_id))
    
    @staticmethod
    def get_top_books(limit=10):
        with get_db_connection() as conn:
            stats = conn.execute('''
                SELECT b.id, b.title, b.author, COUNT(br.id) as borrow_count
                FROM books b
                LEFT JOIN borrow_records br ON b.id = br.book_id
                GROUP BY b.id
                ORDER BY borrow_count DESC
                LIMIT ?
            ''', (limit,)).fetchall()
            return [dict(stat) for stat in stats]
    
    @staticmethod
    def get_user_borrow_stats():
        with get_db_connection() as conn:
            stats = conn.execute('''
                SELECT u.id, u.name, u.student_id, u.user_type, COUNT(br.id) as borrow_count
                FROM users u
                LEFT JOIN borrow_records br ON u.id = br.user_id
                GROUP BY u.id
                ORDER BY borrow_count DESC
            ''').fetchall()
            return [dict(stat) for stat in stats]
    
    @staticmethod
    def get_category_stats():
        with get_db_connection() as conn:
            stats = conn.execute('''
                SELECT b.category, COUNT(br.id) as borrow_count
                FROM books b
                LEFT JOIN borrow_records br ON b.id = br.book_id
                GROUP BY b.category
                ORDER BY borrow_count DESC
            ''').fetchall()
            return [dict(stat) for stat in stats]
