from flask import Blueprint, request, jsonify
from app.services import UserService
from app.errors import APIError

users_bp = Blueprint('users', __name__)


@users_bp.route('', methods=['GET'])
def get_users():
    try:
        filters = {}
        if request.args.get('name'):
            filters['name'] = request.args.get('name')
        if request.args.get('student_id'):
            filters['student_id'] = request.args.get('student_id')
        
        users = UserService.list_users(filters)
        return jsonify(users)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@users_bp.route('', methods=['POST'])
def add_user():
    try:
        data = request.get_json()
        user = UserService.create_user(data)
        return jsonify(user), 201
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@users_bp.route('/<int:user_id>', methods=['GET'])
def get_user(user_id):
    try:
        user = UserService.get_user(user_id)
        return jsonify(user)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@users_bp.route('/<int:user_id>', methods=['PUT'])
def update_user(user_id):
    try:
        data = request.get_json()
        user = UserService.update_user(user_id, data)
        return jsonify(user)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@users_bp.route('/<int:user_id>', methods=['DELETE'])
def delete_user(user_id):
    try:
        UserService.delete_user(user_id)
        return jsonify({'message': '用户删除成功'})
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
