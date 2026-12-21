from dotenv import load_dotenv
load_dotenv()

from flask import Flask, jsonify
from flask_cors import CORS
from routes.auth import auth
from routes.doctors import doctors
from routes.appointments import appointments
from utils.limiter import limiter
from routes.stats import stats

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173"])
limiter.init_app(app)

app.register_blueprint(auth, url_prefix="/api/auth")
app.register_blueprint(doctors, url_prefix="/api/doctors")
app.register_blueprint(appointments, url_prefix="/api/appointments")
app.register_blueprint(stats, url_prefix="/api/stats")

@app.errorhandler(429)
def too_many_requests(e):
    return jsonify(error="Too many attempts. Please try again in a minute."), 429

if __name__ == "__main__":
    app.run(port=5000)