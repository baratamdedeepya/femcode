const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
const authRoutes = require('./routes/auth');
const blockRoutes = require('./routes/blocks');
const roomRoutes = require('./routes/rooms');
const studentRoutes = require('./routes/students');
const examRoutes = require('./routes/exams');
const seatingRoutes = require('./routes/seating');
const examSeatingRoutes = require('./routes/examSeating');
const publicRoutes = require('./routes/public.js');

app.use('/api/auth', authRoutes);
app.use('/api/blocks', blockRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/exams', examRoutes);
app.use('/api/seating', seatingRoutes);
app.use('/api/exam-seating', examSeatingRoutes);
app.use('/api/public', publicRoutes);

// Test route
app.get('/', (req, res) => {
    res.json({
        message: 'ExamSeat Pro API Server',
        version: '1.0.0',
        status: 'running'
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 ExamSeat Pro server running on http://localhost:${PORT}`);
});
