const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all blocks
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM blocks ORDER BY created_at DESC');
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching blocks:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch blocks' });
    }
});

// Create block
router.post('/', async (req, res) => {
    try {
        const { block_name } = req.body;

        if (!block_name) {
            return res.status(400).json({ success: false, message: 'Block name is required' });
        }

        const [result] = await db.query(
            'INSERT INTO blocks (block_name) VALUES (?)',
            [block_name]
        );

        res.status(201).json({
            success: true,
            message: 'Block created successfully',
            data: { id: result.insertId, block_name }
        });

    } catch (error) {
        console.error('Error creating block:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'Block name already exists' });
        }
        res.status(500).json({ success: false, message: 'Failed to create block' });
    }
});

// Update block
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { block_name } = req.body;

        if (!block_name) {
            return res.status(400).json({ success: false, message: 'Block name is required' });
        }

        const [result] = await db.query(
            'UPDATE blocks SET block_name = ? WHERE id = ?',
            [block_name, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Block not found' });
        }

        res.json({ success: true, message: 'Block updated successfully' });

    } catch (error) {
        console.error('Error updating block:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: 'Block name already exists' });
        }
        res.status(500).json({ success: false, message: 'Failed to update block' });
    }
});

// Delete block
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query('DELETE FROM blocks WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Block not found' });
        }

        res.json({ success: true, message: 'Block deleted successfully' });

    } catch (error) {
        console.error('Error deleting block:', error);
        res.status(500).json({ success: false, message: 'Failed to delete block' });
    }
});

module.exports = router;
