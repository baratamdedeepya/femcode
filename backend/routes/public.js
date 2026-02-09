/**
 * Public Routes
 * Accessible without authentication
 */
const express = require('express');
const router = express.Router();
const db = require('../config/db');

/**
 * @route   GET /api/public/stats
 * @desc    Get system statistics for landing page
 * @access  Public
 */
router.get('/stats', async (req, res) => {
    try {
        // Query counts
        const [studentRows] = await db.query('SELECT COUNT(*) as count FROM students');
        const [examRows] = await db.query('SELECT COUNT(*) as count FROM exams');
        const [seatingRows] = await db.query('SELECT COUNT(*) as count FROM seating_arrangements');

        // Count distinct departments (branches)
        const [deptRows] = await db.query('SELECT COUNT(DISTINCT branch) as count FROM students');

        const stats = {
            students: studentRows[0].count,
            exams: examRows[0].count,
            seatsGenerated: seatingRows[0].count,
            departments: deptRows[0].count
        };

        res.json({
            success: true,
            data: stats
        });

    } catch (error) {
        console.error('Error fetching public stats:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch statistics'
        });
    }
});

module.exports = router;
