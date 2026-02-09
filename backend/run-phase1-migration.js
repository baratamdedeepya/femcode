const mysql = require('mysql2/promise');
require('dotenv').config();

async function runPhase1Migration() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('✓ Connected to database\n');
        console.log('Running Phase 1 Migration: Multi-Exam Support\n');

        // Add columns to exams table
        console.log('1. Adding columns to exams table...');

        try {
            await connection.query(`
                ALTER TABLE exams 
                ADD COLUMN branches JSON AFTER session
            `);
            console.log('  ✓ Added branches column');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('  ⚠ branches column already exists');
            } else throw err;
        }

        try {
            await connection.query(`
                ALTER TABLE exams 
                ADD COLUMN subjects JSON AFTER branches
            `);
            console.log('  ✓ Added subjects column');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('  ⚠ subjects column already exists');
            } else throw err;
        }

        try {
            await connection.query(`
                ALTER TABLE exams 
                ADD COLUMN exam_type ENUM('mid', 'semester', 'main') DEFAULT 'semester' AFTER subjects
            `);
            console.log('  ✓ Added exam_type column\n');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('  ⚠ exam_type column already exists\n');
            } else throw err;
        }

        // Add columns to rooms table
        console.log('2. Adding columns to rooms table...');

        try {
            await connection.query(`
                ALTER TABLE rooms 
                ADD COLUMN students_per_bench INT DEFAULT 2 AFTER total_seats
            `);
            console.log('  ✓ Added students_per_bench column');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('  ⚠ students_per_bench column already exists');
            } else throw err;
        }

        try {
            await connection.query(`
                ALTER TABLE rooms 
                ADD COLUMN is_active BOOLEAN DEFAULT TRUE AFTER students_per_bench
            `);
            console.log('  ✓ Added is_active column\n');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('  ⚠ is_active column already exists\n');
            } else throw err;
        }

        // Update existing rooms
        console.log('3. Updating existing data...');
        await connection.query(`
            UPDATE rooms 
            SET students_per_bench = 2 
            WHERE students_per_bench IS NULL
        `);
        console.log('  ✓ Set default bench capacity to 2\n');

        // Create indexes
        console.log('4. Creating indexes...');

        try {
            await connection.query(`
                CREATE INDEX idx_exam_date_session ON exams(exam_date, session)
            `);
            console.log('  ✓ Created index on exam_date and session');
        } catch (err) {
            if (err.code === 'ER_DUP_KEYNAME') {
                console.log('  ⚠ Index already exists');
            } else throw err;
        }

        try {
            await connection.query(`
                CREATE INDEX idx_room_active ON rooms(is_active)
            `);
            console.log('  ✓ Created index on is_active\n');
        } catch (err) {
            if (err.code === 'ER_DUP_KEYNAME') {
                console.log('  ⚠ Index already exists\n');
            } else throw err;
        }

        // Verify
        console.log('=== VERIFICATION ===\n');

        const [examCols] = await connection.query(`
            SHOW COLUMNS FROM exams
        `);
        console.log('Exams table columns:');
        examCols.forEach(col => console.log(`  - ${col.Field} (${col.Type})`));

        console.log('\n');

        const [roomCols] = await connection.query(`
            SHOW COLUMNS FROM rooms
        `);
        console.log('Rooms table columns:');
        roomCols.forEach(col => console.log(`  - ${col.Field} (${col.Type})`));

        console.log('\n✅ Phase 1 Migration completed successfully!\n');
        console.log('New features enabled:');
        console.log('  - Multiple exams per day');
        console.log('  - Session management (FN/AN)');
        console.log('  - Branch/subject configuration per exam');
        console.log('  - Exam type classification (mid/semester/main)');
        console.log('  - Bench capacity support (1/2/3 students)\n');

    } catch (error) {
        console.error('❌ Migration error:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

runPhase1Migration();
