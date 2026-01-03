from flask import Blueprint, request, jsonify
from app.services import StatsService
from app.errors import APIError

stats_bp = Blueprint('stats', __name__)


@stats_bp.route('/top-books', methods=['GET'])
def get_top_books():
    try:
        limit = int(request.args.get('limit', 10))
        stats = StatsService.get_top_books(limit)
        return jsonify(stats)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@stats_bp.route('/user-borrows', methods=['GET'])
def get_user_borrow_stats():
    try:
        stats = StatsService.get_user_borrow_stats()
        return jsonify(stats)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@stats_bp.route('/category-stats', methods=['GET'])
def get_category_stats():
    try:
        stats = StatsService.get_category_stats()
        return jsonify(stats)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
