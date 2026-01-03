from flask import Blueprint, request, jsonify
from app.services import BorrowService
from app.errors import APIError

borrow_bp = Blueprint('borrow', __name__)


@borrow_bp.route('/rules', methods=['GET'])
def get_borrow_rules():
    try:
        rules = BorrowService.get_borrow_rules()
        return jsonify(rules)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@borrow_bp.route('/rules/<int:rule_id>', methods=['PUT'])
def update_borrow_rule(rule_id):
    try:
        data = request.get_json()
        rule = BorrowService.update_borrow_rule(rule_id, data)
        return jsonify(rule)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@borrow_bp.route('', methods=['POST'])
def borrow_book():
    try:
        data = request.get_json()
        result = BorrowService.borrow_book(data['student_id'], data['book_id'])
        return jsonify(result), 201
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@borrow_bp.route('/return', methods=['POST'])
def return_book():
    try:
        data = request.get_json()
        result = BorrowService.return_book(data['record_id'])
        return jsonify(result)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@borrow_bp.route('/renew', methods=['POST'])
def renew_book():
    try:
        data = request.get_json()
        result = BorrowService.renew_book(data['record_id'])
        return jsonify(result)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@borrow_bp.route('/records/current', methods=['GET'])
def get_current_borrow_records():
    try:
        records = BorrowService.get_current_borrows()
        return jsonify(records)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@borrow_bp.route('/records/history', methods=['GET'])
def get_history_borrow_records():
    try:
        records = BorrowService.get_history_borrows()
        return jsonify(records)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@borrow_bp.route('/records/overdue', methods=['GET'])
def get_overdue_records():
    try:
        records = BorrowService.get_overdue_records()
        return jsonify(records)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
