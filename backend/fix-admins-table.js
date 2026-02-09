const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixAdmins() {
    console.log('🔧 Fixing Admins Table...');
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'examseat_db',
            port: process.env.DB_PORT || 3306
        });

        console.log('Connected.');

        console.log('🗑️ Dropping admins table...');
        await connection.query('DROP TABLE IF EXISTS admins');

        console.log('✨ Creating admins table...');
        const createQuery = `
            CREATE TABLE admins (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(100) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        await connection.query(createQuery);

        console.log('👤 Inserting default admin...');
        await connection.query("INSERT INTO admins (username, password) VALUES ('admin', 'admin123')");

        console.log('✅ Admins table fixed.');

        // Verify
        const [rows] = await connection.query('SELECT * FROM admins');
        console.log('Verified Admins:', JSON.stringify(rows, null, 2));

        await connection.end();
    } catch (e) {
        console.error('❌ Fix Failed:', e.message);
    }
}
fixAdmins();
