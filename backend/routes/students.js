const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all students
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM students ORDER BY roll_number');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching students:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch students' });
    }
});

// Get students by branch/department
router.get('/by-branch/:branch', async (req, res) => {
    try {
        const { branch } = req.params;

        const [rows] = await db.query(
            'SELECT * FROM students WHERE branch = ? ORDER BY roll_number',
            [branch]
        );

        res.json({
            success: true,
            data: rows,
            count: rows.length,
            branch: branch
        });
    } catch (error) {
        console.error('Error fetching students by branch:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch students' });
    }
});

// Get branch statistics
router.get('/stats/by-branch', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                branch,
                COUNT(*) as student_count,
                COUNT(DISTINCT year) as year_count
            FROM students 
            GROUP BY branch
            ORDER BY student_count DESC
        `);

        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching branch statistics:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch statistics' });
    }
});

// Create student
router.post('/', async (req, res) => {
    try {
        const { roll_number, name, branch, year, section, subject } = req.body;

        if (!roll_number || !name || !branch || !year) {
            return res.status(400).json({
                success: false,
                message: 'Roll number, name, branch, and year are required'
            });
        }

        const [result] = await db.query(
            'INSERT INTO students (roll_number, name, branch, year, section, subject) VALUES (?, ?, ?, ?, ?, ?)',
            [roll_number, name, branch, year, section, subject]
        );

        res.status(201).json({
            success: true,
            message: 'Student added successfully',
            data: { id: result.insertId, roll_number }
        });

    } catch (error) {
        console.error('Error creating student:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Roll number already exists'
            });
        }
        res.status(500).json({ success: false, message: 'Failed to add student' });
    }
});

// Bulk create students (CSV upload)
router.post('/bulk', async (req, res) => {
    try {
        const { students } = req.body;

        if (!Array.isArray(students) || students.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Students array is required'
            });
        }

        const values = students.map(s => [
            s.roll_number, s.name, s.branch, s.year, s.section, s.subject
        ]);

        const [result] = await db.query(
            'INSERT INTO students (roll_number, name, branch, year, section, subject) VALUES ?',
            [values]
        );

        res.status(201).json({
            success: true,
            message: `${result.affectedRows} students added successfully`
        });

    } catch (error) {
        console.error('Error bulk creating students:', error);
        res.status(500).json({ success: false, message: 'Failed to add students' });
    }
});

// Update student
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { roll_number, name, branch, year, section, subject } = req.body;

        const [result] = await db.query(
            'UPDATE students SET roll_number = ?, name = ?, branch = ?, year = ?, section = ?, subject = ? WHERE id = ?',
            [roll_number, name, branch, year, section, subject, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        res.json({ success: true, message: 'Student updated successfully' });

    } catch (error) {
        console.error('Error updating student:', error);
        res.status(500).json({ success: false, message: 'Failed to update student' });
    }
});

// Delete student
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query('DELETE FROM students WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        res.json({ success: true, message: 'Student deleted successfully' });

    } catch (error) {
        console.error('Error deleting student:', error);
        res.status(500).json({ success: false, message: 'Failed to delete student' });
    }
});

module.exports = router;
