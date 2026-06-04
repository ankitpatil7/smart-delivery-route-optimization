import jwt
import datetime
from flask import request, jsonify, current_app
from functools import wraps
from models import User

def generate_token(user_id, role, email):
    """
    Generate JWT Token for user authentication
    """
    try:
        payload = {
            'exp': datetime.datetime.utcnow() + datetime.timedelta(days=1), # Expire in 24h
            'iat': datetime.datetime.utcnow(),
            'sub': user_id,
            'role': role,
            'email': email
        }
        return jwt.encode(
            payload,
            current_app.config['JWT_SECRET_KEY'],
            algorithm='HS256'
        )
    except Exception as e:
        return str(e)

def token_required(f):
    """
    Decorator to protect API routes with JWT Authentication
    """
    @wraps(f)
    def decorated(*args, **kwargs):
        token = None
        
        # Look in Authorization header
        if 'Authorization' in request.headers:
            auth_header = request.headers['Authorization']
            try:
                # Expecting 'Bearer <token>'
                token = auth_header.split(" ")[1]
            except IndexError:
                return jsonify({'message': 'Bearer token required!'}), 401
                
        if not token:
            return jsonify({'message': 'Authorization Token is missing!'}), 401
            
        try:
            # Decode payload
            data = jwt.decode(token, current_app.config['JWT_SECRET_KEY'], algorithms=['HS256'])
            current_user = User.query.get(data['sub'])
            if not current_user:
                return jsonify({'message': 'Invalid user account!'}), 401
        except jwt.ExpiredSignatureError:
            return jsonify({'message': 'Token has expired!'}), 401
        except jwt.InvalidTokenError:
            return jsonify({'message': 'Invalid token!'}), 401
            
        return f(current_user, *args, **kwargs)
        
    return decorated
