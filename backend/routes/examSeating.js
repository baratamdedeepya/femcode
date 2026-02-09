/**
 * Exam Seating Generation Routes
 * Handles requests for generating exam seating arrangements.
 */
const express = require('express');
const router = express.Router();
const db = require('../config/db'); // Database connection
const { generateExamSeating } = require('../utils/examSeatingGenerator');

/**
 * @route   POST /api/exam-seating/generate
 * @desc    Generate seating arrangement for an exam
 * @access  Admin
 * @body    { examId, examType, selectedBlocks, forceRegenerate }
 */
router.post('/generate', async (req, res) => {
    const { examId, examType, selectedBlocks, forceRegenerate } = req.body;

    // 1. Validation
    if (!examId) {
        return res.status(400).json({ message: 'Exam ID is required' });
    }
    // 2. Fetch Blocks if missing
    let blocksToUse = selectedBlocks;

    if (!blocksToUse || !Array.isArray(blocksToUse) || blocksToUse.length === 0) {
        // Try to fetch from exam
        const [examRows] = await db.query('SELECT selected_blocks FROM exams WHERE id = ?', [examId]);

        if (examRows.length === 0) {
            return res.status(404).json({ message: 'Exam not found' });
        }

        try {
            // Determine if it's JSON string or already object (depends on DB driver/schema, usually string in MySQL JSON type)
            let blocksData = examRows[0].selected_blocks;
            if (typeof blocksData === 'string') {
                blocksToUse = JSON.parse(blocksData);
            } else {
                blocksToUse = blocksData;
            }
        } catch (e) {
            console.error('Error parsing blocks:', e);
            blocksToUse = [];
        }
    }

    if (!blocksToUse || !Array.isArray(blocksToUse) || blocksToUse.length === 0) {
        return res.status(400).json({ message: 'No blocks configured for this exam' });
    }

    // Normalize examType (default to MID_EXAM if invalid)
    const validTypes = ['MID_EXAM', 'SEMESTER_EXAM'];
    const type = validTypes.includes(examType) ? examType : 'MID_EXAM';

    try {
        // 3. Call Generation Logic
        const result = await generateExamSeating(db, examId, type, blocksToUse, {
            forceRegenerate: forceRegenerate === true
        });

        // 3. Response
        res.json({
            success: true,
            message: result.message,
            data: {
                seatsGenerated: result.seatsGenerated,
                unseatedCount: result.unseatedCount
            }
        });

    } catch (error) {
        console.error('Seating Generation Error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to generate seating arrangement',
            error: error.message
        });
    }
});

module.exports = router;
