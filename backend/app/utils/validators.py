import re
from app.errors import ValidationError


def validate_isbn(isbn):
    if not isbn:
        raise ValidationError('ISBN不能为空')
    
    isbn_clean = re.sub(r'[-\s]', '', isbn)
    if len(isbn_clean) not in [10, 13]:
        raise ValidationError('ISBN格式不正确，应为10位或13位')
    
    return isbn_clean


def validate_student_id(student_id):
    if not student_id or len(student_id.strip()) == 0:
        raise ValidationError('学号/工号不能为空')
    return student_id.strip()


def validate_positive_integer(value, field_name):
    try:
        int_value = int(value)
        if int_value <= 0:
            raise ValidationError(f'{field_name}必须大于0')
        return int_value
    except (ValueError, TypeError):
        raise ValidationError(f'{field_name}必须是有效的整数')


def validate_non_negative_integer(value, field_name):
    try:
        int_value = int(value)
        if int_value < 0:
            raise ValidationError(f'{field_name}不能为负数')
        return int_value
    except (ValueError, TypeError):
        raise ValidationError(f'{field_name}必须是有效的整数')


def validate_required_string(value, field_name):
    if not value or len(value.strip()) == 0:
        raise ValidationError(f'{field_name}不能为空')
    return value.strip()


def validate_user_type(user_type):
    if user_type not in ['student', 'teacher']:
        raise ValidationError('用户类型必须是student或teacher')
    return user_type


def validate_book_data(data):
    errors = {}
    
    try:
        data['title'] = validate_required_string(data.get('title'), '书名')
    except ValidationError as e:
        errors['title'] = str(e)
    
    try:
        data['author'] = validate_required_string(data.get('author'), '作者')
    except ValidationError as e:
        errors['author'] = str(e)
    
    try:
        data['isbn'] = validate_isbn(data.get('isbn'))
    except ValidationError as e:
        errors['isbn'] = str(e)
    
    try:
        data['total_count'] = validate_positive_integer(data.get('total_count'), '总数量')
    except ValidationError as e:
        errors['total_count'] = str(e)
    
    try:
        data['available_count'] = validate_non_negative_integer(data.get('available_count'), '在馆数量')
    except ValidationError as e:
        errors['available_count'] = str(e)
    
    if data.get('available_count', 0) > data.get('total_count', 0):
        errors['available_count'] = '在馆数量不能大于总数量'
    
    if errors:
        raise ValidationError('数据验证失败', errors)
    
    return data


def validate_user_data(data):
    errors = {}
    
    try:
        data['name'] = validate_required_string(data.get('name'), '姓名')
    except ValidationError as e:
        errors['name'] = str(e)
    
    try:
        data['student_id'] = validate_student_id(data.get('student_id'))
    except ValidationError as e:
        errors['student_id'] = str(e)
    
    try:
        data['user_type'] = validate_user_type(data.get('user_type'))
    except ValidationError as e:
        errors['user_type'] = str(e)
    
    if errors:
        raise ValidationError('数据验证失败', errors)
    
    return data
