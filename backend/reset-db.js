const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function resetDb() {
    console.log('🔄 Starting Database Reset...');
    try {
        // Connect to MySQL server (no database selected yet)
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            multipleStatements: true // Enable multiple statements query
        });

        console.log('💥 Dropping existing database...');
        await connection.query('DROP DATABASE IF EXISTS examseat_db');

        console.log('✨ Creating new database...');
        await connection.query('CREATE DATABASE examseat_db');
        await connection.query('USE examseat_db');

        console.log('📜 Reading schema.sql...');
        const schemaPath = path.join(__dirname, 'config', 'schema.sql');
        let schema = fs.readFileSync(schemaPath, 'utf8');

        // Filter out CREATE DATABASE and USE statements to avoid redundancy
        schema = schema.replace(/CREATE DATABASE IF NOT EXISTS examseat_db;/g, '');
        schema = schema.replace(/USE examseat_db;/g, '');

        console.log('🚀 Executing schema...');
        await connection.query(schema);

        console.log('✅ Database reset successfully! All tables created.');
        await connection.end();
        process.exit(0);
    } catch (e) {
        console.error('❌ Reset failed:', e.message);
        process.exit(1);
    }
}
resetDb();
