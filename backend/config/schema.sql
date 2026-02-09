-- ExamSeat Pro Database Schema

CREATE DATABASE IF NOT EXISTS examseat_db;
USE examseat_db;

-- DROP tables to ensure clean state
DROP TABLE IF EXISTS seating_arrangements;
DROP TABLE IF EXISTS exams;
DROP TABLE IF EXISTS students;
DROP TABLE IF EXISTS rooms;
DROP TABLE IF EXISTS blocks;
DROP TABLE IF EXISTS admins;

-- Admins table (for authentication)
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin
INSERT IGNORE INTO admins (username, password) VALUES ('admin', 'admin123');

-- Blocks table
CREATE TABLE blocks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    block_name VARCHAR(100) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Rooms table
CREATE TABLE rooms (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `block_id` INT NOT NULL,
    `room_number` VARCHAR(50) NOT NULL,
    `rows` INT NOT NULL,
    `columns` INT NOT NULL,
    `total_seats` INT NOT NULL,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`block_id`) REFERENCES blocks(`id`) ON DELETE CASCADE,
    UNIQUE KEY unique_room (`block_id`, `room_number`)
);

-- Students table
CREATE TABLE students (
    id INT AUTO_INCREMENT PRIMARY KEY,
    roll_number VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    branch VARCHAR(100) NOT NULL,
    year INT NOT NULL,
    section VARCHAR(10),
    subject VARCHAR(200),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Exams table
CREATE TABLE exams (
    id INT AUTO_INCREMENT PRIMARY KEY,
    exam_name VARCHAR(200) NOT NULL,
    exam_date DATE NOT NULL,
    exam_time TIME NOT NULL,
    session ENUM('FN', 'AN') NOT NULL,
    selected_blocks JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seating Arrangements table
CREATE TABLE seating_arrangements (
    id INT AUTO_INCREMENT PRIMARY KEY,
    exam_id INT NOT NULL,
    student_id INT NOT NULL,
    block_id INT NOT NULL,
    room_id INT NOT NULL,
    seat_row INT NOT NULL,
    seat_column INT NOT NULL,
    bench_position VARCHAR(50) NOT NULL DEFAULT 'Left',
    is_locked BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (exam_id) REFERENCES exams(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
    FOREIGN KEY (block_id) REFERENCES blocks(id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE CASCADE,
    UNIQUE KEY unique_seat (exam_id, room_id, seat_row, seat_column)
);

-- Indexes for performance
CREATE INDEX idx_student_roll ON students(roll_number);
CREATE INDEX idx_exam_date ON exams(exam_date);
CREATE INDEX idx_seating_exam ON seating_arrangements(exam_id);
CREATE INDEX idx_seating_student ON seating_arrangements(student_id);
