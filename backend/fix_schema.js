const db = require('./config/db');

async function fix() {
    try {
        console.log("Adding is_locked column...");
        await db.query(`
            ALTER TABLE seating_arrangements
            ADD COLUMN is_locked BOOLEAN DEFAULT FALSE
        `).catch(err => {
            if (err.code !== 'ER_DUP_FIELDNAME') throw err;
            console.log("Column is_locked already exists.");
        });

        console.log("Modifying bench_position column...");
        await db.query(`
            ALTER TABLE seating_arrangements
            MODIFY COLUMN bench_position VARCHAR(50) NOT NULL DEFAULT 'Left'
        `);

        console.log("Schema updated!");

    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}
fix();
