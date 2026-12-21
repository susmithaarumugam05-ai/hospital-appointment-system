from datetime import datetime
from flask import Blueprint, request, jsonify, g
from mysql.connector import IntegrityError
from utils.db import get_db
from utils.security import role_required

appointments = Blueprint("appointments", __name__)

@appointments.post("")
@role_required("patient")
def book():
    data = request.get_json(silent=True) or {}
    try:
        doctor_id = int(data.get("doctor_id"))
        slot = datetime.strptime(str(data.get("slot_time")), "%Y-%m-%d %H:%M")
    except (TypeError, ValueError):
        return jsonify(error="Please enter a valid doctor and slot time"), 400

    db = get_db()
    try:
        cur = db.cursor(dictionary=True)
        cur.execute(
            "SELECT TIME_TO_SEC(start_time) AS start, TIME_TO_SEC(end_time) AS end "
            "FROM doctors WHERE id = %s", (doctor_id,))
        doctor = cur.fetchone()
        if not doctor:
            return jsonify(error="Doctor not found"), 404

        seconds = slot.hour * 3600 + slot.minute * 60
        if (slot <= datetime.now()
                or not doctor["start"] <= seconds < doctor["end"]
                or (seconds - doctor["start"]) % 1800 != 0):
            return jsonify(error="Intha slot available illa"), 400

        cur.execute(
            "INSERT INTO appointments (patient_id, doctor_id, slot_time) VALUES (%s, %s, %s)",
            (g.user_id, doctor_id, slot))
        db.commit()
        return jsonify(message="Booked"), 201
    except IntegrityError:
        return jsonify(error="Slot already booked"), 409
    finally:
        db.close()

@appointments.get("")
@role_required("patient", "doctor", "admin")
def my_list():
    sql = ("SELECT a.id, a.doctor_id, p.name AS patient, u.name AS doctor, "
           "DATE_FORMAT(a.slot_time, '%Y-%m-%d %H:%i') AS slot_time, "
           "a.status, a.notes "
           "FROM appointments a "
           "JOIN users p ON p.id = a.patient_id "
           "JOIN doctors d ON d.id = a.doctor_id "
           "JOIN users u ON u.id = d.user_id ")
    params = ()
    if g.role == "patient":
        sql += "WHERE a.patient_id = %s"
        params = (g.user_id,)
    elif g.role == "doctor":
        sql += "WHERE d.user_id = %s"
        params = (g.user_id,)

    db = get_db()
    try:
        cur = db.cursor(dictionary=True)
        cur.execute(sql, params or None)
        return jsonify(cur.fetchall())
    finally:
        db.close()

@appointments.patch("/<int:appointment_id>")
@role_required("patient", "doctor", "admin")
def update_status(appointment_id):
    status = (request.get_json(silent=True) or {}).get("status")
    allowed = {"patient": ["cancelled"], "doctor": ["completed", "cancelled"],
               "admin": ["completed", "cancelled"]}
    if status not in allowed[g.role]:
        return jsonify(error="Access denied"), 403

    sql = "UPDATE appointments SET status = %s WHERE id = %s AND status = 'booked'"
    params = [status, appointment_id]
    if g.role == "patient":
        sql += " AND patient_id = %s"
        params.append(g.user_id)
    elif g.role == "doctor":
        sql += " AND doctor_id = (SELECT id FROM doctors WHERE user_id = %s)"
        params.append(g.user_id)

    db = get_db()
    try:
        cur = db.cursor()
        cur.execute(sql, params)
        db.commit()
        if cur.rowcount == 0:
            return jsonify(error="Appointment not found"), 404
        return jsonify(message="Updated")
    finally:
        db.close()


@appointments.patch("/<int:appointment_id>/reschedule")
@role_required("patient")
def reschedule(appointment_id):
    data = request.get_json(silent=True) or {}
    try:
        slot = datetime.strptime(str(data.get("slot_time")), "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify(error="Please enter a valid slot time"), 400

    db = get_db()
    try:
        cur = db.cursor(dictionary=True)
        cur.execute(
            "SELECT TIME_TO_SEC(d.start_time) AS start, TIME_TO_SEC(d.end_time) AS end "
            "FROM appointments a JOIN doctors d ON d.id = a.doctor_id "
            "WHERE a.id = %s AND a.patient_id = %s AND a.status = 'booked'",
            (appointment_id, g.user_id))
        appt = cur.fetchone()
        if not appt:
            return jsonify(error="Appointment not found"), 404

        seconds = slot.hour * 3600 + slot.minute * 60
        if (slot <= datetime.now()
                or not appt["start"] <= seconds < appt["end"]
                or (seconds - appt["start"]) % 1800 != 0):
            return jsonify(error="This slot is not available"), 400

        cur.execute("UPDATE appointments SET slot_time = %s WHERE id = %s",
                    (slot, appointment_id))
        db.commit()
        return jsonify(message="Rescheduled")
    except IntegrityError:
        return jsonify(error="Slot already booked"), 409
    finally:
        db.close()


@appointments.patch("/<int:appointment_id>/notes")
@role_required("doctor")
def save_note(appointment_id):
    note = str((request.get_json(silent=True) or {}).get("notes", "")).strip()
    if len(note) > 500:
        return jsonify(error="Note must be 500 characters or less"), 400

    db = get_db()
    try:
        cur = db.cursor()
        cur.execute(
            "SELECT a.id FROM appointments a JOIN doctors d ON d.id = a.doctor_id "
            "WHERE a.id = %s AND d.user_id = %s AND a.status != 'cancelled'",
            (appointment_id, g.user_id))
        if not cur.fetchone():
            return jsonify(error="Appointment not found"), 404

        cur.execute("UPDATE appointments SET notes = %s WHERE id = %s",
                    (note or None, appointment_id))
        db.commit()
        return jsonify(message="Note saved")
    finally:
        db.close()