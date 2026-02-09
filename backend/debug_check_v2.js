const db = require('./config/db');
const fs = require('fs');

async function check() {
    try {
        const results = {};

        // Students Sample
        const [students] = await db.query('SELECT * FROM students LIMIT 10');
        results.studentsSample = students;

        // Seating per Exam
        const [seatingCounts] = await db.query(`
            SELECT exam_id, 
                   COUNT(*) as total, 
                   SUM(CASE WHEN is_locked = 1 THEN 1 ELSE 0 END) as locked 
            FROM seating_arrangements 
            GROUP BY exam_id
        `);
        results.seatingCounts = seatingCounts;

        // Block IDs
        const [blocks] = await db.query('SELECT id, block_name FROM blocks');
        results.blocks = blocks;

        fs.writeFileSync('debug_results_v2.json', JSON.stringify(results, null, 2));
        console.log('Results written to debug_results_v2.json');

    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

check();
