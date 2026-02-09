const db = require('./config/db');

async function checkStats() {
    try {
        console.log("Checking DB Stats...");

        const [students] = await db.query('SELECT COUNT(*) as count FROM students');
        console.log("Students:", students[0].count);

        const [exams] = await db.query('SELECT COUNT(*) as count FROM exams');
        console.log("Exams:", exams[0].count);

        const [seats] = await db.query('SELECT COUNT(*) as count FROM seating_arrangements');
        console.log("Seats:", seats[0].count);

        const [depts] = await db.query('SELECT COUNT(DISTINCT branch) as count FROM students');
        console.log("Departments:", depts[0].count);

    } catch (e) {
        console.error("Error:", e);
    } finally {
        process.exit();
    }
}

checkStats();
