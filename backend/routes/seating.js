const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { generateSeatingArrangement } = require('../utils/seatingAlgorithm');

// Generate seating arrangement
router.post('/generate', async (req, res) => {
    try {
        const { exam_id } = req.body;

        if (!exam_id) {
            return res.status(400).json({
                success: false,
                message: 'Exam ID is required'
            });
        }

        // Get exam details
        const [examRows] = await db.query('SELECT * FROM exams WHERE id = ?', [exam_id]);
        if (examRows.length === 0) {
            return res.status(404).json({ success: false, message: 'Exam not found' });
        }

        const exam = examRows[0];
        const selectedBlocks = JSON.parse(exam.selected_blocks);

        // Get all students
        const [students] = await db.query('SELECT * FROM students');
        if (students.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No students found to allocate'
            });
        }

        // Clear existing arrangements for this exam
        await db.query('DELETE FROM seating_arrangements WHERE exam_id = ?', [exam_id]);

        // Generate new arrangement
        const arrangements = await generateSeatingArrangement(db, exam_id, students, selectedBlocks);

        // Insert arrangements into database
        if (arrangements.length > 0) {
            const values = arrangements.map(a => [
                a.exam_id, a.student_id, a.block_id, a.room_id,
                a.seat_row, a.seat_column, a.bench_position
            ]);

            await db.query(
                `INSERT INTO seating_arrangements 
         (exam_id, student_id, block_id, room_id, seat_row, seat_column, bench_position) 
         VALUES ?`,
                [values]
            );
        }

        res.json({
            success: true,
            message: `Seating arrangement generated for ${arrangements.length} students`,
            data: { total_allocated: arrangements.length }
        });

    } catch (error) {
        console.error('Error generating seating:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to generate seating arrangement'
        });
    }
});

// Get seating arrangement for an exam
router.get('/exam/:examId', async (req, res) => {
    try {
        const { examId } = req.params;

        const [rows] = await db.query(`
      SELECT 
        sa.*,
        s.roll_number, s.name as student_name, s.branch,
        b.block_name,
        r.room_number, r.students_per_bench, r.columns as total_benches, r.rows as total_rows,
        e.exam_name, e.exam_date, e.exam_time, e.session
      FROM seating_arrangements sa
      INNER JOIN students s ON sa.student_id = s.id
      INNER JOIN blocks b ON sa.block_id = b.id
      INNER JOIN rooms r ON sa.room_id = r.id
      INNER JOIN exams e ON sa.exam_id = e.id
      WHERE sa.exam_id = ?
      ORDER BY b.block_name, r.room_number, sa.seat_row, sa.seat_column
    `, [examId]);

        res.json({ success: true, data: rows });

    } catch (error) {
        console.error('Error fetching seating arrangement:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch seating arrangement'
        });
    }
});

// Student seat lookup by roll number
router.get('/student/:rollNumber', async (req, res) => {
    try {
        const { rollNumber } = req.params;

        const [rows] = await db.query(`
      SELECT 
        sa.*,
        s.roll_number, s.name as student_name, s.branch,
        b.block_name,
        r.room_number,
        e.exam_name, e.exam_date, e.exam_time, e.session
      FROM seating_arrangements sa
      INNER JOIN students s ON sa.student_id = s.id
      INNER JOIN blocks b ON sa.block_id = b.id
      INNER JOIN rooms r ON sa.room_id = r.id
      INNER JOIN exams e ON sa.exam_id = e.id
      WHERE s.roll_number = ?
      ORDER BY e.exam_date DESC, e.exam_time DESC
      LIMIT 1
    `, [rollNumber]);

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No seating arrangement found for this roll number'
            });
        }

        res.json({ success: true, data: rows[0] });

    } catch (error) {
        console.error('Error fetching student seat:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch seat details'
        });
    }
});

// Clear seating arrangement for an exam
router.delete('/exam/:examId', async (req, res) => {
    try {
        const { examId } = req.params;

        const [result] = await db.query(
            'DELETE FROM seating_arrangements WHERE exam_id = ?',
            [examId]
        );

        res.json({
            success: true,
            message: `Cleared ${result.affectedRows} seat arrangements`
        });

    } catch (error) {
        console.error('Error clearing seating arrangement:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to clear seating arrangement'
        });
    }
});

module.exports = router;
