import os
from datetime import timedelta


class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    
    DATABASE_PATH = os.environ.get('DATABASE_PATH') or 'library.db'
    
    CORS_ORIGINS = os.environ.get('CORS_ORIGINS', '*').split(',')
    
    JSON_AS_ASCII = False
    JSONIFY_PRETTYPRINT_REGULAR = True


class DevelopmentConfig(Config):
    DEBUG = True
    TESTING = False


class ProductionConfig(Config):
    DEBUG = False
    TESTING = False


class TestingConfig(Config):
    TESTING = True
    DATABASE_PATH = 'test_library.db'


config_by_name = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig
}


def get_config(env='development'):
    return config_by_name.get(env, DevelopmentConfig)
