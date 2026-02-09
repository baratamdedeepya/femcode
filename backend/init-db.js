const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initializeDatabase() {
    try {
        // Connect to MySQL without database selected
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            port: process.env.DB_PORT || 3306,
            multipleStatements: true
        });

        console.log('Connected to MySQL server');

        // Read and execute schema.sql
        const schemaPath = path.join(__dirname, 'config', 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        await connection.query(schema);

        console.log('✅ Database initialized successfully!');
        console.log('   - Database: examseat_db');
        console.log('   - Default admin created (username: admin, password: admin123)');

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('❌ Database initialization failed:', error.message);
        if (error.code === 'ECONNREFUSED') {
            console.error('   Make sure MySQL server is running.');
        }
        process.exit(1);
    }
}

initializeDatabase();
