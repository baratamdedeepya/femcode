const mysql = require('mysql2/promise');
require('dotenv').config();

async function inspect() {
    console.log('Inspecting Admins Table...');
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'examseating_db',
            port: process.env.DB_PORT || 3306
        });

        console.log('Connected to ' + (process.env.DB_NAME || 'examseating_db'));

        try {
            const [columns] = await connection.query("DESCRIBE admins");
            console.log('ADMINS COLUMNS:', columns.map(c => c.Field).join(', '));

            const [rows] = await connection.query("SELECT * FROM admins");
            console.log('ADMINS DATA:', JSON.stringify(rows, null, 2));

        } catch (e) { console.log('Error:', e.message); }

        await connection.end();
    } catch (e) {
        console.error('Connection Failed:', e.message);
    }
}
inspect();
