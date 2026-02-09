const express = require('express');
const router = express.Router();
const db = require('../config/db');

// Get all rooms
router.get('/', async (req, res) => {
    try {
        const [rows] = await db.query(`
      SELECT r.*, b.block_name 
      FROM rooms r 
      INNER JOIN blocks b ON r.block_id = b.id 
      ORDER BY b.block_name, r.room_number
    `);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching rooms:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch rooms' });
    }
});

// Get rooms by block
router.get('/block/:blockId', async (req, res) => {
    try {
        const { blockId } = req.params;
        const [rows] = await db.query(
            'SELECT * FROM rooms WHERE block_id = ? ORDER BY room_number',
            [blockId]
        );
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error('Error fetching rooms:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch rooms' });
    }
});

// Create room
router.post('/', async (req, res) => {
    try {
        const { block_id, room_number, rows, columns, students_per_bench } = req.body;

        if (!block_id || !room_number || !rows || !columns) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        if (rows <= 0 || columns <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Rows and columns must be positive numbers'
            });
        }

        const studentsPerBench = students_per_bench || 2;
        const totalSeats = rows * columns * studentsPerBench;

        const [result] = await db.query(
            `INSERT INTO rooms (block_id, room_number, \`rows\`, \`columns\`, total_seats, students_per_bench, is_active) 
             VALUES (?, ?, ?, ?, ?, ?, TRUE)`,
            [block_id, room_number, rows, columns, totalSeats, studentsPerBench]
        );

        res.status(201).json({
            success: true,
            message: 'Room created successfully',
            data: { id: result.insertId, room_number, total_seats: totalSeats }
        });

    } catch (error) {
        console.error('Error creating room:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                success: false,
                message: 'Room number already exists in this block'
            });
        }
        res.status(500).json({ success: false, message: 'Failed to create room' });
    }
});


// Update room
router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { block_id, room_number, rows, columns } = req.body;

        if (!block_id || !room_number || !rows || !columns) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        const total_seats = rows * columns;

        const [result] = await db.query(
            'UPDATE rooms SET block_id = ?, room_number = ?, `rows` = ?, `columns` = ?, total_seats = ? WHERE id = ?',
            [block_id, room_number, rows, columns, total_seats, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Room not found' });
        }

        res.json({ success: true, message: 'Room updated successfully' });

    } catch (error) {
        console.error('Error updating room:', error);
        res.status(500).json({ success: false, message: 'Failed to update room' });
    }
});

// Delete room
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query('DELETE FROM rooms WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Room not found' });
        }

        res.json({ success: true, message: 'Room deleted successfully' });

    } catch (error) {
        console.error('Error deleting room:', error);
        res.status(500).json({ success: false, message: 'Failed to delete room' });
    }
});

module.exports = router;
