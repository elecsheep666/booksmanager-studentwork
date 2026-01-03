import datetime
from app.models import Book, User, BorrowRule, BorrowRecord
from app.errors import BusinessError, NotFoundError, ConflictError
from app.utils import validate_book_data, validate_user_data


class BookService:
    @staticmethod
    def list_books(filters=None):
        return Book.get_all(filters)
    
    @staticmethod
    def get_book(book_id):
        return Book.get_by_id(book_id)
    
    @staticmethod
    def create_book(data):
        validated_data = validate_book_data(data)
        
        existing_book = Book.get_by_isbn(validated_data['isbn'])
        if existing_book:
            raise ConflictError('ISBN已存在')
        
        book_id = Book.create(validated_data)
        return Book.get_by_id(book_id)
    
    @staticmethod
    def update_book(book_id, data):
        validated_data = validate_book_data(data)
        
        Book.get_by_id(book_id)
        
        existing_book = Book.get_by_isbn(validated_data['isbn'])
        if existing_book and existing_book['id'] != book_id:
            raise ConflictError('ISBN已被其他图书使用')
        
        Book.update(book_id, validated_data)
        return Book.get_by_id(book_id)
    
    @staticmethod
    def delete_book(book_id):
        Book.get_by_id(book_id)
        Book.delete(book_id)


class UserService:
    @staticmethod
    def list_users(filters=None):
        return User.get_all(filters)
    
    @staticmethod
    def get_user(user_id):
        return User.get_by_id(user_id)
    
    @staticmethod
    def create_user(data):
        validated_data = validate_user_data(data)
        
        existing_user = User.get_by_student_id(validated_data['student_id'])
        if existing_user:
            raise ConflictError('学号/工号已存在')
        
        user_id = User.create(validated_data)
        return User.get_by_id(user_id)
    
    @staticmethod
    def update_user(user_id, data):
        validated_data = validate_user_data(data)
        
        User.get_by_id(user_id)
        
        existing_user = User.get_by_student_id(validated_data['student_id'])
        if existing_user and existing_user['id'] != user_id:
            raise ConflictError('学号/工号已被其他用户使用')
        
        User.update(user_id, validated_data)
        return User.get_by_id(user_id)
    
    @staticmethod
    def delete_user(user_id):
        User.get_by_id(user_id)
        User.delete(user_id)


class BorrowService:
    @staticmethod
    def borrow_book(student_id, book_id):
        user = User.get_by_student_id(student_id)
        if not user:
            raise NotFoundError('用户不存在')
        
        book = Book.get_by_id(book_id)
        if book['available_count'] <= 0:
            raise BusinessError('图书已借完')
        
        if User.has_overdue_records(user['id']):
            raise BusinessError('用户有逾期未还图书，不能继续借阅')
        
        borrow_rule = BorrowRule.get_by_user_type(user['user_type'])
        current_borrow_count = User.get_borrow_count(user['id'])
        
        if current_borrow_count >= borrow_rule['max_count']:
            raise BusinessError(f'已达到借阅上限{borrow_rule["max_count"]}本')
        
        borrow_date = datetime.datetime.now().strftime('%Y-%m-%d')
        due_date = (datetime.datetime.now() + datetime.timedelta(days=borrow_rule['max_days'])).strftime('%Y-%m-%d')
        
        BorrowRecord.create(user['id'], book['id'], borrow_date, due_date)
        Book.update_available_count(book['id'], -1)
        
        return {'message': '借阅成功'}
    
    @staticmethod
    def return_book(record_id):
        record = BorrowRecord.get_by_id(record_id)
        
        if record['status'] != 'borrowed':
            raise BusinessError('借阅记录不存在或已归还')
        
        return_date = datetime.datetime.now().strftime('%Y-%m-%d')
        BorrowRecord.update_status(record_id, return_date, 'returned')
        Book.update_available_count(record['book_id'], 1)
        
        return {'message': '归还成功'}
    
    @staticmethod
    def renew_book(record_id):
        record = BorrowRecord.get_by_id(record_id)
        
        if record['status'] != 'borrowed':
            raise BusinessError('借阅记录不存在或已归还')
        
        user = User.get_by_id(record['user_id'])
        borrow_rule = BorrowRule.get_by_user_type(user['user_type'])
        
        due_date = datetime.datetime.strptime(record['due_date'], '%Y-%m-%d')
        new_due_date = (due_date + datetime.timedelta(days=borrow_rule['max_days'])).strftime('%Y-%m-%d')
        
        BorrowRecord.update_due_date(record_id, new_due_date)
        
        return {'message': '续借成功', 'new_due_date': new_due_date}
    
    @staticmethod
    def get_current_borrows():
        records = BorrowRecord.get_current()
        
        today = datetime.datetime.now().date()
        result = []
        for record in records:
            record_dict = record.copy()
            due_date = datetime.datetime.strptime(record_dict['due_date'], '%Y-%m-%d').date()
            if due_date < today:
                record_dict['overdue_days'] = (today - due_date).days
                record_dict['status'] = 'overdue'
                BorrowRecord.update_status(record_dict['id'], None, 'overdue')
            result.append(record_dict)
        
        return result
    
    @staticmethod
    def get_history_borrows():
        return BorrowRecord.get_history()
    
    @staticmethod
    def get_overdue_records():
        records = BorrowRecord.get_overdue()
        
        today = datetime.datetime.now().date()
        result = []
        for record in records:
            record_dict = record.copy()
            due_date = datetime.datetime.strptime(record_dict['due_date'], '%Y-%m-%d').date()
            record_dict['overdue_days'] = (today - due_date).days
            result.append(record_dict)
        
        return result
    
    @staticmethod
    def get_borrow_rules():
        return BorrowRule.get_all()
    
    @staticmethod
    def update_borrow_rule(rule_id, data):
        BorrowRule.get_by_id(rule_id)
        BorrowRule.update(rule_id, data)
        return BorrowRule.get_by_id(rule_id)


class StatsService:
    @staticmethod
    def get_top_books(limit=10):
        return BorrowRecord.get_top_books(limit)
    
    @staticmethod
    def get_user_borrow_stats():
        return BorrowRecord.get_user_borrow_stats()
    
    @staticmethod
    def get_category_stats():
        return BorrowRecord.get_category_stats()
