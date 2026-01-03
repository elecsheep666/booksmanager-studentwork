from app.utils import get_db_connection
from app.errors import NotFoundError


class BorrowRule:
    @staticmethod
    def get_all():
        with get_db_connection() as conn:
            rules = conn.execute('SELECT * FROM borrow_rules').fetchall()
            return [dict(rule) for rule in rules]
    
    @staticmethod
    def get_by_id(rule_id):
        with get_db_connection() as conn:
            rule = conn.execute('SELECT * FROM borrow_rules WHERE id = ?', (rule_id,)).fetchone()
            if not rule:
                raise NotFoundError('借阅规则不存在')
            return dict(rule)
    
    @staticmethod
    def get_by_user_type(user_type):
        with get_db_connection() as conn:
            rule = conn.execute('SELECT * FROM borrow_rules WHERE user_type = ?', (user_type,)).fetchone()
            return dict(rule) if rule else None
    
    @staticmethod
    def update(rule_id, data):
        with get_db_connection() as conn:
            conn.execute('''
                UPDATE borrow_rules
                SET max_days = ?, max_count = ?
                WHERE id = ?
            ''', (data['max_days'], data['max_count'], rule_id))
