import sqlite3
from app.utils import get_db_connection
from app.errors import NotFoundError, ConflictError


class Book:
    @staticmethod
    def get_all(filters=None):
        with get_db_connection() as conn:
            query = 'SELECT * FROM books'
            params = []
            
            conditions = []
            if filters:
                if filters.get('title'):
                    conditions.append('title LIKE ?')
                    params.append(f'%{filters["title"]}%')
                if filters.get('author'):
                    conditions.append('author LIKE ?')
                    params.append(f'%{filters["author"]}%')
                if filters.get('isbn'):
                    conditions.append('isbn LIKE ?')
                    params.append(f'%{filters["isbn"]}%')
                if filters.get('category'):
                    conditions.append('category LIKE ?')
                    params.append(f'%{filters["category"]}%')
            
            if conditions:
                query += ' WHERE ' + ' AND '.join(conditions)
            
            books = conn.execute(query, params).fetchall()
            return [dict(book) for book in books]
    
    @staticmethod
    def get_by_id(book_id):
        with get_db_connection() as conn:
            book = conn.execute('SELECT * FROM books WHERE id = ?', (book_id,)).fetchone()
            if not book:
                raise NotFoundError('图书不存在')
            return dict(book)
    
    @staticmethod
    def get_by_isbn(isbn):
        with get_db_connection() as conn:
            book = conn.execute('SELECT * FROM books WHERE isbn = ?', (isbn,)).fetchone()
            return dict(book) if book else None
    
    @staticmethod
    def create(data):
        with get_db_connection() as conn:
            try:
                cursor = conn.execute('''
                    INSERT INTO books (title, author, isbn, publisher, publish_date, category, total_count, available_count)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ''', (
                    data['title'], data['author'], data['isbn'],
                    data.get('publisher'), data.get('publish_date'),
                    data.get('category'), data['total_count'], data['available_count']
                ))
                return cursor.lastrowid
            except sqlite3.IntegrityError:
                raise ConflictError('ISBN已存在')
    
    @staticmethod
    def update(book_id, data):
        with get_db_connection() as conn:
            conn.execute('''
                UPDATE books
                SET title = ?, author = ?, isbn = ?, publisher = ?, publish_date = ?, category = ?, total_count = ?, available_count = ?
                WHERE id = ?
            ''', (
                data['title'], data['author'], data['isbn'],
                data.get('publisher'), data.get('publish_date'),
                data.get('category'), data['total_count'], data['available_count'],
                book_id
            ))
    
    @staticmethod
    def delete(book_id):
        with get_db_connection() as conn:
            conn.execute('DELETE FROM books WHERE id = ?', (book_id,))
    
    @staticmethod
    def update_available_count(book_id, change):
        with get_db_connection() as conn:
            conn.execute('''
                UPDATE books
                SET available_count = available_count + ?
                WHERE id = ?
            ''', (change, book_id))
