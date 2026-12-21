import bcrypt
from flask import Blueprint, request, jsonify
from mysql.connector import IntegrityError
from utils.db import get_db
from utils.security import create_token
from utils.limiter import limiter

auth = Blueprint("auth", __name__)

@auth.post("/register")
def register():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))
    if not name or "@" not in email or not 8 <= len(password.encode()) <= 72:
        return jsonify(error="Name, valid email and 8-72 character password required"), 400

    hashed = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
    db = get_db()
    try:
        cur = db.cursor()
        cur.execute(
            "INSERT INTO users (name, email, password_hash) VALUES (%s, %s, %s)",
            (name, email, hashed),
        )
        db.commit()
    except IntegrityError:
        return jsonify(error="Email already registered"), 409
    finally:
        db.close()
    return jsonify(message="Registered"), 201

@auth.post("/login")
@limiter.limit("5 per minute")
def login():
    data = request.get_json(silent=True) or {}
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", "")).encode()

    db = get_db()
    try:
        cur = db.cursor(dictionary=True)
        cur.execute("SELECT * FROM users WHERE email = %s", (email,))
        user = cur.fetchone()
    finally:
        db.close()

    if (not user or len(password) > 72
            or not bcrypt.checkpw(password, user["password_hash"].encode())):
        return jsonify(error="Wrong email or password"), 401
    return jsonify(token=create_token(user), role=user["role"], name=user["name"])