const db = require('./config/db');

async function check() {
    try {
        const [rows] = await db.query('DESCRIBE seating_arrangements');
        console.log(rows);
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}

check();
