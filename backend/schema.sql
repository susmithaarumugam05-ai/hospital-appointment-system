CREATE DATABASE hospital_app;
USE hospital_app;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,
  role ENUM('patient','doctor','admin') NOT NULL DEFAULT 'patient'
);

CREATE TABLE doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  specialization VARCHAR(100) NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT NOT NULL,
  doctor_id INT NOT NULL,
  slot_time DATETIME NOT NULL,
  status ENUM('booked','completed','cancelled') NOT NULL DEFAULT 'booked',
  notes VARCHAR(500) NULL,
  active TINYINT AS (IF(status='cancelled', NULL, 1)) STORED,
  UNIQUE (doctor_id, slot_time, active),
  FOREIGN KEY (patient_id) REFERENCES users(id),
  FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);

SELECT id, name, email, role, password_hash FROM hospital_app.users;

SHOW TABLES;