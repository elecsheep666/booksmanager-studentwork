import sqlite3
from app.utils import get_db_connection
from app.errors import NotFoundError, ConflictError


class User:
    @staticmethod
    def get_all(filters=None):
        with get_db_connection() as conn:
            query = 'SELECT * FROM users'
            params = []
            
            conditions = []
            if filters:
                if filters.get('name'):
                    conditions.append('name LIKE ?')
                    params.append(f'%{filters["name"]}%')
                if filters.get('student_id'):
                    conditions.append('student_id LIKE ?')
                    params.append(f'%{filters["student_id"]}%')
            
            if conditions:
                query += ' WHERE ' + ' AND '.join(conditions)
            
            users = conn.execute(query, params).fetchall()
            return [dict(user) for user in users]
    
    @staticmethod
    def get_by_id(user_id):
        with get_db_connection() as conn:
            user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
            if not user:
                raise NotFoundError('用户不存在')
            return dict(user)
    
    @staticmethod
    def get_by_student_id(student_id):
        with get_db_connection() as conn:
            user = conn.execute('SELECT * FROM users WHERE student_id = ?', (student_id,)).fetchone()
            return dict(user) if user else None
    
    @staticmethod
    def create(data):
        with get_db_connection() as conn:
            try:
                cursor = conn.execute('''
                    INSERT INTO users (name, student_id, contact, user_type)
                    VALUES (?, ?, ?, ?)
                ''', (
                    data['name'], data['student_id'], data.get('contact'), data['user_type']
                ))
                return cursor.lastrowid
            except sqlite3.IntegrityError:
                raise ConflictError('学号/工号已存在')
    
    @staticmethod
    def update(user_id, data):
        with get_db_connection() as conn:
            conn.execute('''
                UPDATE users
                SET name = ?, student_id = ?, contact = ?, user_type = ?
                WHERE id = ?
            ''', (
                data['name'], data['student_id'], data.get('contact'), data['user_type'], user_id
            ))
    
    @staticmethod
    def delete(user_id):
        with get_db_connection() as conn:
            conn.execute('DELETE FROM users WHERE id = ?', (user_id,))
    
    @staticmethod
    def get_borrow_count(user_id):
        with get_db_connection() as conn:
            result = conn.execute('''
                SELECT COUNT(*) FROM borrow_records
                WHERE user_id = ? AND status = 'borrowed'
            ''', (user_id,)).fetchone()
            return result[0] if result else 0
    
    @staticmethod
    def has_overdue_records(user_id):
        with get_db_connection() as conn:
            result = conn.execute('''
                SELECT COUNT(*) FROM borrow_records
                WHERE user_id = ? AND status = 'overdue'
            ''', (user_id,)).fetchone()
            return result[0] > 0 if result else False
