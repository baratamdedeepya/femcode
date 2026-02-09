-- Add role and department columns to admins table

USE examseat_db;

-- Add new columns for role-based access control
ALTER TABLE admins 
ADD COLUMN IF NOT EXISTS role ENUM('admin', 'department') DEFAULT 'admin' AFTER password,
ADD COLUMN IF NOT EXISTS department VARCHAR(50) AFTER role;

-- Update existing admin to have admin role
UPDATE admins SET role = 'admin', department = NULL WHERE username = 'admin';

-- Update department users with their roles and departments
UPDATE admins SET role = 'department', department = 'CSE' WHERE username = 'cse_dept';
UPDATE admins SET role = 'department', department = 'ECE' WHERE username = 'ece_dept';
UPDATE admins SET role = 'department', department = 'EEE' WHERE username = 'eee_dept';
UPDATE admins SET role = 'department', department = 'MECH' WHERE username = 'mech_dept';
UPDATE admins SET role = 'department', department = 'CIVIL' WHERE username = 'civil_dept';
UPDATE admins SET role = 'department', department = 'IT' WHERE username = 'it_dept';
UPDATE admins SET role = 'department', department = 'CSM' WHERE username = 'csm_dept';
UPDATE admins SET role = 'department', department = 'CSD' WHERE username = 'csd_dept';
UPDATE admins SET role = 'department', department = 'DIPLOMA' WHERE username = 'diploma_dept';
UPDATE admins SET role = 'department', department = 'MTECH' WHERE username = 'mtech_dept';
UPDATE admins SET role = 'department', department = 'MBA' WHERE username = 'mba_dept';
UPDATE admins SET role = 'department', department = 'MCA' WHERE username = 'mca_dept';

-- Verify the changes
SELECT id, username, role, department FROM admins ORDER BY role, username;
