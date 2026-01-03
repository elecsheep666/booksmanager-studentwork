from flask import Blueprint, request, jsonify
from app.services import BookService
from app.errors import APIError

books_bp = Blueprint('books', __name__)


@books_bp.route('', methods=['GET'])
def get_books():
    try:
        filters = {}
        if request.args.get('title'):
            filters['title'] = request.args.get('title')
        if request.args.get('author'):
            filters['author'] = request.args.get('author')
        if request.args.get('isbn'):
            filters['isbn'] = request.args.get('isbn')
        if request.args.get('category'):
            filters['category'] = request.args.get('category')
        
        books = BookService.list_books(filters)
        return jsonify(books)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@books_bp.route('', methods=['POST'])
def add_book():
    try:
        data = request.get_json()
        book = BookService.create_book(data)
        return jsonify(book), 201
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@books_bp.route('/<int:book_id>', methods=['GET'])
def get_book(book_id):
    try:
        book = BookService.get_book(book_id)
        return jsonify(book)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@books_bp.route('/<int:book_id>', methods=['PUT'])
def update_book(book_id):
    try:
        data = request.get_json()
        book = BookService.update_book(book_id, data)
        return jsonify(book)
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code


@books_bp.route('/<int:book_id>', methods=['DELETE'])
def delete_book(book_id):
    try:
        BookService.delete_book(book_id)
        return jsonify({'message': '图书删除成功'})
    except APIError as e:
        return jsonify(e.to_dict()), e.status_code
