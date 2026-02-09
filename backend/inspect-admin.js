const mysql = require('mysql2/promise');
require('dotenv').config();

async function inspectAdmin() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'examseating_db',
            port: process.env.DB_PORT || 3306
        });

        const [rows] = await connection.query('SELECT * FROM admins');
        console.log('Admins:', JSON.stringify(rows, null, 2));

        await connection.end();
    } catch (e) {
        console.error('Error:', e.message);
    }
}
inspectAdmin();
