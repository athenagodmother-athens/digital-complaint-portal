-- Digital Complaint Portal - MySQL Database Schema
-- Import this schema into MySQL / phpMyAdmin when connecting your PHP REST API.

CREATE DATABASE IF NOT EXISTS digital_complaint_portal
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE digital_complaint_portal;

CREATE TABLE IF NOT EXISTS citizens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  address VARCHAR(255) NOT NULL,
  ward VARCHAR(50) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  department VARCHAR(120) NOT NULL DEFAULT 'Municipal Operations',
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS complaints (
  id INT AUTO_INCREMENT PRIMARY KEY,
  reference_code VARCHAR(30) NOT NULL UNIQUE,
  citizen_id INT NOT NULL,
  title VARCHAR(180) NOT NULL,
  category ENUM(
    'Roads & Potholes',
    'Water Supply',
    'Street Lighting',
    'Sanitation & Waste',
    'Drainage & Flooding',
    'Public Safety',
    'Other'
  ) NOT NULL,
  location VARCHAR(255) NOT NULL,
  ward VARCHAR(50) NOT NULL,
  priority ENUM('Low', 'Medium', 'High') NOT NULL DEFAULT 'Medium',
  description TEXT NOT NULL,
  status ENUM('Pending', 'In Progress', 'Resolved', 'Rejected') NOT NULL DEFAULT 'Pending',
  admin_remarks TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_complaints_citizen
    FOREIGN KEY (citizen_id) REFERENCES citizens(id)
    ON DELETE CASCADE
);

CREATE INDEX idx_complaints_citizen_id ON complaints(citizen_id);
CREATE INDEX idx_complaints_status ON complaints(status);
CREATE INDEX idx_complaints_category ON complaints(category);
