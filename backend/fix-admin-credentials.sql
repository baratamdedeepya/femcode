-- Fix Admin Credentials
-- Run this in MySQL Workbench or phpMyAdmin

USE examseat_db;

-- Clear existing admins (optional - only if you want to start fresh)
-- DELETE FROM admins;

-- Insert or update admin credentials
INSERT INTO admins (username, password) 
VALUES ('admin', 'admin123')
ON DUPLICATE KEY UPDATE password = 'admin123';

-- Verify the admin exists
SELECT * FROM admins;
