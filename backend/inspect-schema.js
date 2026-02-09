const mysql = require('mysql2/promise');
require('dotenv').config();

async function inspect() {
    console.log('Inspecting DB...');
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'examseat_db',
            port: process.env.DB_PORT || 3306
        });

        console.log('Connected to ' + (process.env.DB_NAME || 'examseat_db'));

        try {
            const [blocks] = await connection.query("DESCRIBE blocks");
            console.log('BLOCKS COLUMNS:', blocks.map(c => c.Field).join(', '));
        } catch (e) { console.log('BLOCKS Error:', e.message); }

        try {
            const [rooms] = await connection.query("DESCRIBE rooms");
            console.log('ROOMS COLUMNS:', rooms.map(c => c.Field).join(', '));
        } catch (e) { console.log('ROOMS Error:', e.message); }

        await connection.end();
    } catch (e) {
        console.error('Connection Failed:', e.message);
    }
}
inspect();
