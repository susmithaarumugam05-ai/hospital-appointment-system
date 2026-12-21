# Hospital Appointment Booking System

React, Flask and MySQL web app with role-based access.

## Features

- Patient: register, login, book, reschedule and cancel appointments
- Patient: view doctor's notes on appointments
- Doctor: view, complete and cancel own appointments, add notes for patients
- Admin: add, edit and delete doctors, view stats dashboard
- Search and filter appointments by name, status and date
- Booked time slots are hidden from the booking form
- JWT login, bcrypt password hashing, double-booking prevention
- Login rate limiting (5 attempts per minute)
- Automated API tests with pytest (cd backend, then: pytest test_api.py)


## Setup
1. Run backend/schema.sql in MySQL
2. Create backend/.env with DB_HOST, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET
3. In backend: pip install -r requirements.txt, python create_admin.py, python app.py
4. In frontend: npm install --legacy-peer-deps, npm run dev