const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all exams
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM exams ORDER BY exam_date DESC, exam_time DESC');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching exams:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch exams' });
    }
});

// Get exams by date
router.get('/by-date/:date', async (req, res) => {
    try {
        const { date } = req.params;
        const [rows] = await db.query(
            'SELECT * FROM exams WHERE exam_date = ? ORDER BY session, exam_time',
            [date]
        );
        res.json({
            success: true,
            data: rows,
            count: rows.length
        });
    } catch (error) {
        console.error('Error fetching exams by date:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch exams' });
    }
});

// Get exams by session
router.get('/by-session/:session', async (req, res) => {
    try {
        const { session } = req.params;

        if (!['FN', 'AN'].includes(session)) {
            return res.status(400).json({
                success: false,
                message: 'Session must be either FN or AN'
            });
        }

        const [rows] = await db.query(
            'SELECT * FROM exams WHERE session = ? ORDER BY exam_date DESC, exam_time',
            [session]
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching exams by session:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch exams' });
    }
});

// Get exams by exam type
router.get('/by-type/:type', async (req, res) => {
    try {
        const { type } = req.params;

        if (!['mid', 'semester', 'main'].includes(type)) {
            return res.status(400).json({
                success: false,
                message: 'Exam type must be mid, semester, or main'
            });
        }

        const [rows] = await db.query(
            'SELECT * FROM exams WHERE exam_type = ? ORDER BY exam_date DESC, exam_time',
            [type]
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching exams by type:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch exams' });
    }
});

// Create exam
router.post('/', async (req, res) => {
    try {
        const {
            exam_name,
            exam_date,
            exam_time,
            session,
            selected_blocks,
            branches,      // NEW: Array of branches participating
            subjects,      // NEW: Object mapping branches to subjects
            exam_type      // NEW: 'mid', 'semester', or 'main'
        } = req.body;

        if (!exam_name || !exam_date || !exam_time || !session || !selected_blocks) {
            return res.status(400).json({
                success: false,
                message: 'All required fields must be provided'
            });
        }

        if (!['FN', 'AN'].includes(session)) {
            return res.status(400).json({
                success: false,
                message: 'Session must be either FN or AN'
            });
        }

        const blocksJson = JSON.stringify(selected_blocks);
        const branchesJson = branches ? JSON.stringify(branches) : null;
        const subjectsJson = subjects ? JSON.stringify(subjects) : null;
        const examType = exam_type || 'semester';

        const [result] = await db.query(
            `INSERT INTO exams 
            (exam_name, exam_date, exam_time, session, selected_blocks, branches, subjects, exam_type) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [exam_name, exam_date, exam_time, session, blocksJson, branchesJson, subjectsJson, examType]
        );

        res.status(201).json({
            success: true,
            message: 'Exam created successfully',
            data: {
                id: result.insertId,
                exam_name,
                session,
                exam_type: examType
            }
        });

    } catch (error) {
        console.error('Error creating exam:', error);
        res.status(500).json({ success: false, message: 'Failed to create exam' });
    }
});

// Update exam
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const {
            exam_name,
            exam_date,
            exam_time,
            session,
            selected_blocks,
            branches,
            subjects,
            exam_type
        } = req.body;

        const blocksJson = JSON.stringify(selected_blocks);
        const branchesJson = branches ? JSON.stringify(branches) : null;
        const subjectsJson = subjects ? JSON.stringify(subjects) : null;
        const examType = exam_type || 'semester';

        const [result] = await db.query(
            `UPDATE exams 
            SET exam_name = ?, exam_date = ?, exam_time = ?, session = ?, 
                selected_blocks = ?, branches = ?, subjects = ?, exam_type = ? 
            WHERE id = ?`,
            [exam_name, exam_date, exam_time, session, blocksJson, branchesJson, subjectsJson, examType, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Exam not found' });
        }

        res.json({ success: true, message: 'Exam updated successfully' });

    } catch (error) {
        console.error('Error updating exam:', error);
        res.status(500).json({ success: false, message: 'Failed to update exam' });
    }
});

// Delete exam
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query('DELETE FROM exams WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Exam not found' });
        }

        res.json({ success: true, message: 'Exam deleted successfully' });

    } catch (error) {
        console.error('Error deleting exam:', error);
        res.status(500).json({ success: false, message: 'Failed to delete exam' });
    }
});

module.exports = router;
