import os
from datetime import datetime, timedelta, timezone
from functools import wraps
import jwt
from flask import request, jsonify, g

def create_token(user):
    payload = {
        "sub": str(user["id"]),
        "role": user["role"],
        "exp": datetime.now(timezone.utc) + timedelta(hours=8),
    }
    return jwt.encode(payload, os.getenv("JWT_SECRET"), algorithm="HS256")

def role_required(*roles):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            token = request.headers.get("Authorization", "").removeprefix("Bearer ")
            try:
                data = jwt.decode(token, os.getenv("JWT_SECRET"), algorithms=["HS256"])
            except jwt.InvalidTokenError:
                return jsonify(error="Please login"), 401
            if data["role"] not in roles:
                return jsonify(error="Access denied"), 403
            g.user_id = int(data["sub"])
            g.role = data["role"]
            return fn(*args, **kwargs)
        return wrapper
    return decorator