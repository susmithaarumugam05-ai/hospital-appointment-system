from datetime import datetime
import bcrypt
from flask import Blueprint, request, jsonify
from mysql.connector import IntegrityError
from utils.db import get_db
from utils.security import role_required

doctors = Blueprint("doctors", __name__)


def parse_days(value):
    if not isinstance(value, list) or not value:
        return None
    try:
        days = sorted({int(d) for d in value})
    except (TypeError, ValueError):
        return None
    if any(d < 1 or d > 7 for d in days):
        return None
    return ",".join(str(d) for d in days)


@doctors.post("")
@role_required("admin")
def add_doctor():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", "")).encode()
    specialization = str(data.get("specialization", "")).strip()
    days = parse_days(data.get("working_days", [1, 2, 3, 4, 5, 6, 7]))
    try:
        start = datetime.strptime(str(data.get("start_time")), "%H:%M").time()
        end = datetime.strptime(str(data.get("end_time")), "%H:%M").time()
    except ValueError:
        return jsonify(error="Time must be in HH:MM format"), 400

    if (not name or "@" not in email or not specialization or not days
            or not 8 <= len(password) <= 72 or start >= end):
        return jsonify(error="Please enter valid details"), 400

    hashed = bcrypt.hashpw(password, bcrypt.gensalt()).decode()
    db = get_db()
    try:
        cur = db.cursor()
        cur.execute(
            "INSERT INTO users (name, email, password_hash, role) VALUES (%s, %s, %s, 'doctor')",
            (name, email, hashed),
        )
        cur.execute(
            "INSERT INTO doctors (user_id, specialization, start_time, end_time, working_days) "
            "VALUES (%s, %s, %s, %s, %s)",
            (cur.lastrowid, specialization, start, end, days),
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
            "SELECT d.id, u.name, d.specialization, d.working_days, "
            "TIME_FORMAT(d.start_time, '%H:%i') AS start_time, "
            "TIME_FORMAT(d.end_time, '%H:%i') AS end_time "
            "FROM doctors d JOIN users u ON u.id = d.user_id"
        )
        return jsonify(cur.fetchall())
    finally:
        db.close()


@doctors.get("/<int:doctor_id>/booked")
@role_required("patient")
def booked_slots(doctor_id):
    date = request.args.get("date", "")
    try:
        datetime.strptime(date, "%Y-%m-%d")
    except ValueError:
        return jsonify(error="Please enter a valid date"), 400

    db = get_db()
    try:
        cur = db.cursor()
        cur.execute(
            "SELECT TIME_FORMAT(slot_time, '%H:%i') FROM appointments "
            "WHERE doctor_id = %s AND DATE(slot_time) = %s AND status != 'cancelled'",
            (doctor_id, date))
        return jsonify([row[0] for row in cur.fetchall()])
    finally:
        db.close()


@doctors.patch("/<int:doctor_id>")
@role_required("admin")
def edit_doctor(doctor_id):
    data = request.get_json(silent=True) or {}
    specialization = str(data.get("specialization", "")).strip()
    days = parse_days(data.get("working_days"))
    try:
        start = datetime.strptime(str(data.get("start_time")), "%H:%M").time()
        end = datetime.strptime(str(data.get("end_time")), "%H:%M").time()
    except ValueError:
        return jsonify(error="Time must be in HH:MM format"), 400
    if not specialization or not days or start >= end:
        return jsonify(error="Please enter valid details"), 400

    db = get_db()
    try:
        cur = db.cursor()
        cur.execute("SELECT id FROM doctors WHERE id = %s", (doctor_id,))
        if not cur.fetchone():
            return jsonify(error="Doctor not found"), 404
        cur.execute(
            "UPDATE doctors SET specialization = %s, start_time = %s, end_time = %s, "
            "working_days = %s WHERE id = %s",
            (specialization, start, end, days, doctor_id),
        )
        db.commit()
        return jsonify(message="Doctor updated")
    finally:
        db.close()


@doctors.delete("/<int:doctor_id>")
@role_required("admin")
def delete_doctor(doctor_id):
    db = get_db()
    try:
        cur = db.cursor()
        cur.execute("SELECT user_id FROM doctors WHERE id = %s", (doctor_id,))
        row = cur.fetchone()
        if not row:
            return jsonify(error="Doctor not found"), 404

        cur.execute("SELECT COUNT(*) FROM appointments WHERE doctor_id = %s", (doctor_id,))
        if cur.fetchone()[0] > 0:
            return jsonify(error="Cannot delete a doctor who has appointments"), 409

        cur.execute("DELETE FROM doctors WHERE id = %s", (doctor_id,))
        cur.execute("DELETE FROM users WHERE id = %s", (row[0],))
        db.commit()
        return jsonify(message="Doctor deleted")
    finally:
        db.close()