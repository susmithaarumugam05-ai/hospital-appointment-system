# Hospital Appointment Booking System

React, Flask and MySQL web app with role-based access.

## Features
- Patient: register, login, book and cancel appointments
- Doctor: view, complete and cancel own appointments
- Admin: add doctors and manage all appointments
- JWT login, bcrypt password hashing, double-booking prevention

## Setup
1. Run backend/schema.sql in MySQL
2. Create backend/.env with DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET
3. In backend: pip install -r requirements.txt, python create_admin.py, python app.py
4. In frontend: npm install --legacy-peer-deps, npm run dev