const db = require('./config/db');
const fs = require('fs');

async function check() {
    try {
        const results = {};

        const [exams] = await db.query('SELECT id, exam_name, selected_blocks FROM exams');
        results.exams = exams;

        const [blocks] = await db.query('SELECT * FROM blocks');
        results.blocks = blocks;

        const [rooms] = await db.query('SELECT * FROM rooms');
        results.rooms = rooms;

        const [students] = await db.query('SELECT COUNT(*) as count FROM students');
        results.studentCount = students[0].count;

        const [seats] = await db.query('SELECT COUNT(*) as count FROM seating_arrangements');
        results.seatCount = seats[0].count;

        fs.writeFileSync('debug_results.json', JSON.stringify(results, null, 2));
        console.log('Results written to debug_results.json');

    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

check();
