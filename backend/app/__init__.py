from flask import Flask, jsonify
from flask_cors import CORS
from app.config import get_config
from app.utils import init_db, setup_logging, register_error_handlers
from app.routes import books_bp, users_bp, borrow_bp, stats_bp


def create_app(config_name='development'):
    app = Flask(__name__)
    app.config.from_object(get_config(config_name))
    
    CORS(app, origins=app.config['CORS_ORIGINS'])
    
    setup_logging(app)
    register_error_handlers(app)
    
    init_db()
    
    app.register_blueprint(books_bp, url_prefix='/api/books')
    app.register_blueprint(users_bp, url_prefix='/api/users')
    app.register_blueprint(borrow_bp, url_prefix='/api/borrow')
    app.register_blueprint(stats_bp, url_prefix='/api/stats')
    
    @app.route('/api/health')
    def health_check():
        return jsonify({'status': 'ok'})
    
    return app
