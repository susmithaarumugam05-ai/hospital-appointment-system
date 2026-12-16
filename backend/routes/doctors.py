from datetime import datetime
import bcrypt
from flask import Blueprint, request, jsonify
from mysql.connector import IntegrityError
from utils.db import get_db
from utils.security import role_required

doctors = Blueprint("doctors", __name__)

@doctors.post("")
@role_required("admin")
def add_doctor():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", "")).encode()
    specialization = str(data.get("specialization", "")).strip()
    try:
        start = datetime.strptime(str(data.get("start_time")), "%H:%M").time()
        end = datetime.strptime(str(data.get("end_time")), "%H:%M").time()
    except ValueError:
        return jsonify(error="Time HH:MM format la venum"), 400

    if (not name or "@" not in email or not specialization
            or not 8 <= len(password) <= 72 or start >= end):
        return jsonify(error="Details sariya kudunga"), 400

    hashed = bcrypt.hashpw(password, bcrypt.gensalt()).decode()
    db = get_db()
    try:
        cur = db.cursor()
        cur.execute(
            "INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, 'doctor')",
            (name, email, hashed),
        )
        cur.execute(
            "INSERT INTO doctors (user_id, specialization, start_time, end_time) VALUES (%s, %s, %s, %s)",
            (cur.lastrowid, specialization, start, end),
        )
        db.commit()
    except IntegrityError:
        return jsonify(error="Email already registered"), 409
    finally:
        db.close()
    return jsonify(message="Doctor added"), 201

@doctors.get("")
@role_required("patient", "doctor", "admin")
def list_doctors():
    db = get_db()
    try:
        cur = db.cursor(dictionary=True)
        cur.execute(
            "SELECT d.id, u.name, d.specialization, "
            "TIME_FORMAT(d.start_time, '%H:%i') AS start_time, "
            "TIME_FORMAT(d.end_time, '%H:%i') AS end_time "
            "FROM doctors d JOIN users u ON u.id = d.user_id"
        )
        return jsonify(cur.fetchall())
    finally:
        db.close()