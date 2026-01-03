from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import datetime
import json

app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 连接数据库
def get_db_connection():
    conn = sqlite3.connect('library.db')
    conn.row_factory = sqlite3.Row
    return conn

# 初始化数据库
def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # 创建图书表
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
    
    # 创建用户表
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
    
    # 创建借阅规则表
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS borrow_rules (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_type TEXT NOT NULL CHECK (user_type IN ('student', 'teacher')),
            max_days INTEGER NOT NULL,
            max_count INTEGER NOT NULL
        )
    ''')
    
    # 创建借阅记录表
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
    
    # 插入默认借阅规则
    cursor.execute('SELECT COUNT(*) FROM borrow_rules')
    if cursor.fetchone()[0] == 0:
        cursor.execute('INSERT INTO borrow_rules (user_type, max_days, max_count) VALUES (?, ?, ?)', 
                      ('student', 30, 5))
        cursor.execute('INSERT INTO borrow_rules (user_type, max_days, max_count) VALUES (?, ?, ?)', 
                      ('teacher', 60, 10))
    
    conn.commit()
    conn.close()

# 启动时初始化数据库
init_db()

# ========== 图书管理API ==========

# 获取所有图书
@app.route('/api/books', methods=['GET'])
def get_books():
    conn = get_db_connection()
    query = 'SELECT * FROM books'
    params = []
    
    # 搜索条件
    title = request.args.get('title')
    author = request.args.get('author')
    isbn = request.args.get('isbn')
    category = request.args.get('category')
    
    conditions = []
    if title:
        conditions.append('title LIKE ?')
        params.append(f'%{title}%')
    if author:
        conditions.append('author LIKE ?')
        params.append(f'%{author}%')
    if isbn:
        conditions.append('isbn LIKE ?')
        params.append(f'%{isbn}%')
    if category:
        conditions.append('category LIKE ?')
        params.append(f'%{category}%')
    
    if conditions:
        query += ' WHERE ' + ' AND '.join(conditions)
    
    books = conn.execute(query, params).fetchall()
    conn.close()
    
    return jsonify([dict(book) for book in books])

# 添加图书
@app.route('/api/books', methods=['POST'])
def add_book():
    data = request.get_json()
    conn = get_db_connection()
    
    try:
        conn.execute('''
            INSERT INTO books (title, author, isbn, publisher, publish_date, category, total_count, available_count)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (
            data['title'], data['author'], data['isbn'],
            data['publisher'], data['publish_date'],
            data['category'], data['total_count'], data['available_count']
        ))
        conn.commit()
        conn.close()
        return jsonify({'message': '图书添加成功'}), 201
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({'error': 'ISBN已存在'}), 400

# 获取图书详情
@app.route('/api/books/<int:book_id>', methods=['GET'])
def get_book(book_id):
    conn = get_db_connection()
    book = conn.execute('SELECT * FROM books WHERE id = ?', (book_id,)).fetchone()
    conn.close()
    
    if book is None:
        return jsonify({'error': '图书不存在'}), 404
    
    return jsonify(dict(book))

# 更新图书信息
@app.route('/api/books/<int:book_id>', methods=['PUT'])
def update_book(book_id):
    data = request.get_json()
    conn = get_db_connection()
    
    conn.execute('''
        UPDATE books
        SET title = ?, author = ?, isbn = ?, publisher = ?, publish_date = ?, category = ?, total_count = ?, available_count = ?
        WHERE id = ?
    ''', (
        data['title'], data['author'], data['isbn'],
        data['publisher'], data['publish_date'],
        data['category'], data['total_count'], data['available_count'],
        book_id
    ))
    
    conn.commit()
    conn.close()
    return jsonify({'message': '图书信息更新成功'})

# 删除图书
@app.route('/api/books/<int:book_id>', methods=['DELETE'])
def delete_book(book_id):
    conn = get_db_connection()
    conn.execute('DELETE FROM books WHERE id = ?', (book_id,))
    conn.commit()
    conn.close()
    return jsonify({'message': '图书删除成功'})

# ========== 用户管理API ==========

# 获取所有用户
@app.route('/api/users', methods=['GET'])
def get_users():
    conn = get_db_connection()
    query = 'SELECT * FROM users'
    params = []
    
    # 搜索条件
    name = request.args.get('name')
    student_id = request.args.get('student_id')
    
    conditions = []
    if name:
        conditions.append('name LIKE ?')
        params.append(f'%{name}%')
    if student_id:
        conditions.append('student_id LIKE ?')
        params.append(f'%{student_id}%')
    
    if conditions:
        query += ' WHERE ' + ' AND '.join(conditions)
    
    users = conn.execute(query, params).fetchall()
    conn.close()
    
    return jsonify([dict(user) for user in users])

# 添加用户
@app.route('/api/users', methods=['POST'])
def add_user():
    data = request.get_json()
    conn = get_db_connection()
    
    try:
        conn.execute('''
            INSERT INTO users (name, student_id, contact, user_type)
            VALUES (?, ?, ?, ?)
        ''', (
            data['name'], data['student_id'], data['contact'], data['user_type']
        ))
        conn.commit()
        conn.close()
        return jsonify({'message': '用户添加成功'}), 201
    except sqlite3.IntegrityError:
        conn.close()
        return jsonify({'error': '学号/工号已存在'}), 400

# 获取用户详情
@app.route('/api/users/<int:user_id>', methods=['GET'])
def get_user(user_id):
    conn = get_db_connection()
    user = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,)).fetchone()
    conn.close()
    
    if user is None:
        return jsonify({'error': '用户不存在'}), 404
    
    return jsonify(dict(user))

# 更新用户信息
@app.route('/api/users/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    data = request.get_json()
    conn = get_db_connection()
    
    conn.execute('''
        UPDATE users
        SET name = ?, student_id = ?, contact = ?, user_type = ?
        WHERE id = ?
    ''', (
        data['name'], data['student_id'], data['contact'], data['user_type'], user_id
    ))
    
    conn.commit()
    conn.close()
    return jsonify({'message': '用户信息更新成功'})

# 删除用户
@app.route('/api/users/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    conn = get_db_connection()
    conn.execute('DELETE FROM users WHERE id = ?', (user_id,))
    conn.commit()
    conn.close()
    return jsonify({'message': '用户删除成功'})

# ========== 借阅管理API ==========

# 获取借阅规则
@app.route('/api/borrow-rules', methods=['GET'])
def get_borrow_rules():
    conn = get_db_connection()
    rules = conn.execute('SELECT * FROM borrow_rules').fetchall()
    conn.close()
    return jsonify([dict(rule) for rule in rules])

# 更新借阅规则
@app.route('/api/borrow-rules/<int:rule_id>', methods=['PUT'])
def update_borrow_rule(rule_id):
    data = request.get_json()
    conn = get_db_connection()
    
    conn.execute('''
        UPDATE borrow_rules
        SET max_days = ?, max_count = ?
        WHERE id = ?
    ''', (data['max_days'], data['max_count'], rule_id))
    
    conn.commit()
    conn.close()
    return jsonify({'message': '借阅规则更新成功'})

# 办理借阅
@app.route('/api/borrow', methods=['POST'])
def borrow_book():
    data = request.get_json()
    conn = get_db_connection()
    
    # 检查用户是否存在
    user = conn.execute('SELECT * FROM users WHERE student_id = ?', (data['student_id'],)).fetchone()
    if not user:
        conn.close()
        return jsonify({'error': '用户不存在'}), 404
    
    user_id = user['id']
    user_type = user['user_type']
    
    # 检查图书是否存在
    book = conn.execute('SELECT * FROM books WHERE id = ?', (data['book_id'],)).fetchone()
    if not book:
        conn.close()
        return jsonify({'error': '图书不存在'}), 404
    
    # 检查图书是否可借
    if book['available_count'] <= 0:
        conn.close()
        return jsonify({'error': '图书已借完'}), 400
    
    # 检查用户是否有逾期记录
    overdue_records = conn.execute('''
        SELECT * FROM borrow_records
        WHERE user_id = ? AND status = 'overdue'
    ''', (user_id,)).fetchall()
    
    if overdue_records:
        conn.close()
        return jsonify({'error': '用户有逾期未还图书，不能继续借阅'}), 400
    
    # 检查用户当前借阅数量是否超过限制
    borrow_rules = conn.execute('SELECT * FROM borrow_rules WHERE user_type = ?', (user_type,)).fetchone()
    current_borrow_count = conn.execute('''
        SELECT COUNT(*) FROM borrow_records
        WHERE user_id = ? AND status = 'borrowed'
    ''', (user_id,)).fetchone()[0]
    
    if current_borrow_count >= borrow_rules['max_count']:
        conn.close()
        return jsonify({'error': f'已达到借阅上限{borrow_rules["max_count"]}本'}), 400
    
    # 计算借阅日期和应还日期
    borrow_date = datetime.datetime.now().strftime('%Y-%m-%d')
    due_date = (datetime.datetime.now() + datetime.timedelta(days=borrow_rules['max_days'])).strftime('%Y-%m-%d')
    
    # 添加借阅记录
    conn.execute('''
        INSERT INTO borrow_records (user_id, book_id, borrow_date, due_date)
        VALUES (?, ?, ?, ?)
    ''', (user_id, book['id'], borrow_date, due_date))
    
    # 更新图书在馆数量
    conn.execute('''
        UPDATE books
        SET available_count = available_count - 1
        WHERE id = ?
    ''', (book['id'],))
    
    conn.commit()
    conn.close()
    return jsonify({'message': '借阅成功'}), 201

# 办理归还
@app.route('/api/return', methods=['POST'])
def return_book():
    data = request.get_json()
    conn = get_db_connection()
    
    # 检查借阅记录
    record = conn.execute('''
        SELECT * FROM borrow_records
        WHERE id = ? AND status = 'borrowed'
    ''', (data['record_id'],)).fetchone()
    
    if not record:
        conn.close()
        return jsonify({'error': '借阅记录不存在或已归还'}), 404
    
    # 更新借阅记录
    return_date = datetime.datetime.now().strftime('%Y-%m-%d')
    conn.execute('''
        UPDATE borrow_records
        SET return_date = ?, status = 'returned'
        WHERE id = ?
    ''', (return_date, data['record_id']))
    
    # 更新图书在馆数量
    conn.execute('''
        UPDATE books
        SET available_count = available_count + 1
        WHERE id = ?
    ''', (record['book_id'],))
    
    conn.commit()
    conn.close()
    return jsonify({'message': '归还成功'})

# 续借图书
@app.route('/api/renew', methods=['POST'])
def renew_book():
    data = request.get_json()
    conn = get_db_connection()
    
    # 检查借阅记录
    record = conn.execute('''
        SELECT br.*, u.user_type, b.title
        FROM borrow_records br
        JOIN users u ON br.user_id = u.id
        JOIN books b ON br.book_id = b.id
        WHERE br.id = ? AND br.status = 'borrowed'
    ''', (data['record_id'],)).fetchone()
    
    if not record:
        conn.close()
        return jsonify({'error': '借阅记录不存在或已归还'}), 404
    
    # 获取借阅规则
    borrow_rules = conn.execute('SELECT * FROM borrow_rules WHERE user_type = ?', (record['user_type'],)).fetchone()
    
    # 计算新的应还日期
    due_date = datetime.datetime.strptime(record['due_date'], '%Y-%m-%d')
    new_due_date = (due_date + datetime.timedelta(days=borrow_rules['max_days'])).strftime('%Y-%m-%d')
    
    # 更新借阅记录
    conn.execute('''
        UPDATE borrow_records
        SET due_date = ?
        WHERE id = ?
    ''', (new_due_date, data['record_id']))
    
    conn.commit()
    conn.close()
    return jsonify({'message': '续借成功', 'new_due_date': new_due_date})

# 获取当前借阅记录
@app.route('/api/borrow-records/current', methods=['GET'])
def get_current_borrow_records():
    conn = get_db_connection()
    records = conn.execute('''
        SELECT br.*, u.name, u.student_id, b.title, b.author, b.isbn
        FROM borrow_records br
        JOIN users u ON br.user_id = u.id
        JOIN books b ON br.book_id = b.id
        WHERE br.status = 'borrowed'
    ''').fetchall()
    
    # 检查是否逾期
    today = datetime.datetime.now().date()
    result = []
    for record in records:
        record_dict = dict(record)
        due_date = datetime.datetime.strptime(record_dict['due_date'], '%Y-%m-%d').date()
        if due_date < today:
            record_dict['overdue_days'] = (today - due_date).days
            # 更新为逾期状态
            conn.execute('''
                UPDATE borrow_records
                SET status = 'overdue'
                WHERE id = ?
            ''', (record_dict['id'],))
        result.append(record_dict)
    
    conn.commit()
    conn.close()
    return jsonify(result)

# 获取历史借阅记录
@app.route('/api/borrow-records/history', methods=['GET'])
def get_history_borrow_records():
    conn = get_db_connection()
    records = conn.execute('''
        SELECT br.*, u.name, u.student_id, b.title, b.author, b.isbn
        FROM borrow_records br
        JOIN users u ON br.user_id = u.id
        JOIN books b ON br.book_id = b.id
        WHERE br.status = 'returned'
    ''').fetchall()
    conn.close()
    return jsonify([dict(record) for record in records])

# 获取逾期记录
@app.route('/api/borrow-records/overdue', methods=['GET'])
def get_overdue_records():
    conn = get_db_connection()
    records = conn.execute('''
        SELECT br.*, u.name, u.student_id, b.title, b.author, b.isbn
        FROM borrow_records br
        JOIN users u ON br.user_id = u.id
        JOIN books b ON br.book_id = b.id
        WHERE br.status = 'overdue'
    ''').fetchall()
    
    today = datetime.datetime.now().date()
    result = []
    for record in records:
        record_dict = dict(record)
        due_date = datetime.datetime.strptime(record_dict['due_date'], '%Y-%m-%d').date()
        record_dict['overdue_days'] = (today - due_date).days
        result.append(record_dict)
    
    conn.close()
    return jsonify(result)

# ========== 数据统计API ==========

# 图书借阅排行榜
@app.route('/api/stats/top-books', methods=['GET'])
def get_top_books():
    conn = get_db_connection()
    stats = conn.execute('''
        SELECT b.id, b.title, b.author, COUNT(br.id) as borrow_count
        FROM books b
        LEFT JOIN borrow_records br ON b.id = br.book_id
        GROUP BY b.id
        ORDER BY borrow_count DESC
        LIMIT 10
    ''').fetchall()
    conn.close()
    return jsonify([dict(stat) for stat in stats])

# 用户借阅数量统计
@app.route('/api/stats/user-borrows', methods=['GET'])
def get_user_borrow_stats():
    conn = get_db_connection()
    stats = conn.execute('''
        SELECT u.id, u.name, u.student_id, u.user_type, COUNT(br.id) as borrow_count
        FROM users u
        LEFT JOIN borrow_records br ON u.id = br.user_id
        GROUP BY u.id
        ORDER BY borrow_count DESC
    ''').fetchall()
    conn.close()
    return jsonify([dict(stat) for stat in stats])

# 分类借阅比例统计
@app.route('/api/stats/category-stats', methods=['GET'])
def get_category_stats():
    conn = get_db_connection()
    stats = conn.execute('''
        SELECT b.category, COUNT(br.id) as borrow_count
        FROM books b
        LEFT JOIN borrow_records br ON b.id = br.book_id
        GROUP BY b.category
        ORDER BY borrow_count DESC
    ''').fetchall()
    conn.close()
    return jsonify([dict(stat) for stat in stats])

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
