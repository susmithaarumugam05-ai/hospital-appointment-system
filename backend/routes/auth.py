import bcrypt
from flask import Blueprint, request, jsonify, g
from mysql.connector import IntegrityError
from utils.db import get_db
from utils.limiter import limiter
from utils.security import create_token, role_required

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


@auth.get("/me")
@role_required("patient", "doctor", "admin")
def me():
    db = get_db()
    try:
        cur = db.cursor(dictionary=True)
        cur.execute("SELECT name, email, role FROM users WHERE id = %s", (g.user_id,))
        user = cur.fetchone()
        if not user:
            return jsonify(error="User not found"), 404

        if user["role"] == "doctor":
            cur.execute(
                "SELECT d.specialization, "
                "TIME_FORMAT(d.start_time, '%H:%i') AS start_time, "
                "TIME_FORMAT(d.end_time, '%H:%i') AS end_time, "
                "(SELECT COUNT(*) FROM appointments WHERE doctor_id = d.id) AS total, "
                "(SELECT COUNT(*) FROM appointments WHERE doctor_id = d.id "
                " AND status = 'booked' AND slot_time >= NOW()) AS upcoming "
                "FROM doctors d WHERE d.user_id = %s", (g.user_id,))
            user.update(cur.fetchone() or {})
        elif user["role"] == "patient":
            cur.execute(
                "SELECT COUNT(*) AS total, "
                "COUNT(CASE WHEN status = 'booked' AND slot_time >= NOW() THEN 1 END) AS upcoming, "
                "COUNT(CASE WHEN status = 'completed' THEN 1 END) AS completed "
                "FROM appointments WHERE patient_id = %s", (g.user_id,))
            user.update(cur.fetchone())
        return jsonify(user)
    finally:
        db.close()

@auth.patch("/password")
@limiter.limit("5 per minute")
@role_required("patient", "doctor", "admin")
def change_password():
    data = request.get_json(silent=True) or {}
    current = str(data.get("current_password", "")).encode()
    new = str(data.get("new_password", "")).encode()

    if not 8 <= len(new) <= 72:
        return jsonify(error="New password must be 8-72 characters"), 400
    if current == new:
        return jsonify(error="New password must be different"), 400

    db = get_db()
    try:
        cur = db.cursor(dictionary=True)
        cur.execute("SELECT password_hash FROM users WHERE id = %s", (g.user_id,))
        row = cur.fetchone()
        if (not row or len(current) > 72
                or not bcrypt.checkpw(current, row["password_hash"].encode())):
            return jsonify(error="Current password is incorrect"), 401

        hashed = bcrypt.hashpw(new, bcrypt.gensalt()).decode()
        cur.execute("UPDATE users SET password_hash = %s WHERE id = %s",
                    (hashed, g.user_id))
        db.commit()
        return jsonify(message="Password changed")
    finally:
        db.close()