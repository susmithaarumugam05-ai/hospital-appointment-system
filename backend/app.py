from dotenv import load_dotenv
load_dotenv()

from flask import Flask
from flask_cors import CORS
from routes.auth import auth

from routes.doctors import doctors
from routes.appointments import appointments

app = Flask(__name__)
CORS(app, origins=["http://localhost:5173"])
app.register_blueprint(auth, url_prefix="/api/auth")
app.register_blueprint(doctors, url_prefix="/api/doctors")
app.register_blueprint(appointments, url_prefix="/api/appointments")

if __name__ == "__main__":
    app.run(port=5000)