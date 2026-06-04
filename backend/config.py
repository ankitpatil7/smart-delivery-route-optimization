import os

class Config:
    # Secret keys
    SECRET_KEY = os.environ.get('SECRET_KEY', 'default_secret_key_change_in_production')
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET', 'smart_route_jwt_secret_key_2026_xyz')
    
    # Database Settings
    MYSQL_HOST = os.environ.get('MYSQL_HOST')
    MYSQL_USER = os.environ.get('MYSQL_USER')
    MYSQL_PASSWORD = os.environ.get('MYSQL_PASSWORD')
    MYSQL_DB = os.environ.get('MYSQL_DB')
    
    if MYSQL_HOST and MYSQL_USER and MYSQL_PASSWORD and MYSQL_DB:
        SQLALCHEMY_DATABASE_URI = f"mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}/{MYSQL_DB}"
    else:
        # Fallback to local SQLite database in project directory
        SQLALCHEMY_DATABASE_URI = "sqlite:///routes.db"
        
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Optimization Engine Parameters
    DEFAULT_DEPOT_LATITUDE = float(os.environ.get('DEPOT_LAT', 40.7128)) # Manhattan Center
    DEFAULT_DEPOT_LONGITUDE = float(os.environ.get('DEPOT_LNG', -74.0060))
