from flask import Blueprint, jsonify
from utils.db import get_db
from utils.security import role_required

stats = Blueprint("stats", __name__)

@stats.get("")
@role_required("admin")
def get_stats():
    db = get_db()
    try:
        cur = db.cursor(dictionary=True)
        cur.execute(
            "SELECT "
            "(SELECT COUNT(*) FROM users WHERE role = 'patient') AS patients, "
            "(SELECT COUNT(*) FROM doctors) AS doctors, "
            "(SELECT COUNT(*) FROM appointments "
            " WHERE DATE(slot_time) = CURDATE() AND status = 'booked') AS today, "
            "(SELECT COUNT(*) FROM appointments "
            " WHERE slot_time >= NOW() AND status = 'booked') AS upcoming"
        )
        return jsonify(cur.fetchone())
    finally:
        db.close()