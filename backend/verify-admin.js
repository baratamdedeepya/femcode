const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkAdmin() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'examseat_db',
            port: process.env.DB_PORT || 3306
        });

        console.log('Connected to MySQL server');

        const [rows] = await connection.query('SELECT * FROM admins');

        console.log('--- ADMINS TABLE ---');
        console.log(rows);

        if (rows.length === 0) {
            console.log('No admins found. Inserting default admin...');
            await connection.query('INSERT INTO admins (username, password) VALUES (?, ?)', ['admin', 'admin123']);
            console.log('Inserted admin: admin / admin123');
        } else {
            console.log('Admin user exists.');
        }

        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

checkAdmin();
