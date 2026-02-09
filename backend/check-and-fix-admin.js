const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkAdmins() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('✓ Connected to database\n');

        // Check admins table
        const [admins] = await connection.query('SELECT * FROM admins');
        console.log('Current admins in database:');
        console.table(admins);

        // Check if admin/admin123 exists
        const [adminCheck] = await connection.query(
            'SELECT * FROM admins WHERE username = ? AND password = ?',
            ['admin', 'admin123']
        );

        if (adminCheck.length === 0) {
            console.log('\n⚠ Admin credentials NOT found in database!');
            console.log('Inserting admin credentials...\n');

            await connection.query(
                'INSERT INTO admins (username, password) VALUES (?, ?) ON DUPLICATE KEY UPDATE password = ?',
                ['admin', 'admin123', 'admin123']
            );

            console.log('✓ Admin credentials inserted/updated successfully!');

            // Verify
            const [verify] = await connection.query('SELECT * FROM admins');
            console.log('\nUpdated admins table:');
            console.table(verify);
        } else {
            console.log('\n✓ Admin credentials found in database!');
        }

        await connection.end();
    } catch (error) {
        console.error('Error:', error.message);
    }
}

checkAdmins();
