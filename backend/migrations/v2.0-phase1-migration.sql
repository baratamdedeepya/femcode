-- ExamSPM v2.0 Database Migration
-- Phase 1: Multi-Exam Support

USE examseat_db;

-- Step 1: Backup existing exams table
CREATE TABLE IF NOT EXISTS exams_backup_v1 AS SELECT * FROM exams;

-- Step 2: Add new columns to exams table
ALTER TABLE exams 
ADD COLUMN IF NOT EXISTS session ENUM('FN', 'AN') DEFAULT 'FN' AFTER exam_time,
ADD COLUMN IF NOT EXISTS branches JSON AFTER session,
ADD COLUMN IF NOT EXISTS subjects JSON AFTER branches,
ADD COLUMN IF NOT EXISTS exam_type ENUM('mid', 'semester', 'main') DEFAULT 'semester' AFTER subjects;

-- Step 3: Update existing records with default session based on time
UPDATE exams 
SET session = CASE 
    WHEN exam_time < '12:00:00' THEN 'FN'
    ELSE 'AN'
END
WHERE session IS NULL;

-- Step 4: Add new columns to rooms table for bench capacity
ALTER TABLE rooms
ADD COLUMN IF NOT EXISTS students_per_bench INT DEFAULT 2 AFTER total_seats,
ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE AFTER students_per_bench;

-- Step 5: Update existing rooms with default bench capacity
UPDATE rooms 
SET students_per_bench = 2 
WHERE students_per_bench IS NULL;

-- Step 6: Add randomization seed to seating_arrangements
ALTER TABLE seating_arrangements
ADD COLUMN IF NOT EXISTS randomization_seed VARCHAR(50) AFTER bench_position,
ADD COLUMN IF NOT EXISTS allocated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER randomization_seed;

-- Step 7: Create index for faster queries by date and session
CREATE INDEX IF NOT EXISTS idx_exam_date_session ON exams(exam_date, session);

-- Step 8: Create index for active rooms
CREATE INDEX IF NOT EXISTS idx_room_active ON rooms(is_active);

-- Verification queries
SELECT 'Migration completed successfully!' AS status;
SELECT COUNT(*) AS total_exams FROM exams;
SELECT COUNT(*) AS total_rooms FROM rooms;
SELECT COUNT(*) AS total_seating FROM seating_arrangements;
