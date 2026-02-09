const mysql = require('mysql2/promise');
require('dotenv').config();

async function setupAllCredentials() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('✓ Connected to database\n');

        // Insert main admin
        console.log('Setting up ADMIN credentials...');
        await connection.query(
            'INSERT INTO admins (username, password) VALUES (?, ?) ON DUPLICATE KEY UPDATE password = ?',
            ['admin', 'admin123', 'admin123']
        );
        console.log('✓ Admin: admin / admin123\n');

        // Department credentials from .env
        const departments = [
            { username: 'cse_dept', password: 'cse123', branch: 'CSE' },
            { username: 'ece_dept', password: 'ece123', branch: 'ECE' },
            { username: 'eee_dept', password: 'eee123', branch: 'EEE' },
            { username: 'mech_dept', password: 'mech123', branch: 'MECH' },
            { username: 'civil_dept', password: 'civil123', branch: 'CIVIL' },
            { username: 'it_dept', password: 'it123', branch: 'IT' },
            { username: 'csm_dept', password: 'csm123', branch: 'CSM' },
            { username: 'csd_dept', password: 'csd123', branch: 'CSD' },
            { username: 'diploma_dept', password: 'diploma123', branch: 'DIPLOMA' },
            { username: 'mtech_dept', password: 'mtech123', branch: 'MTECH' },
            { username: 'mba_dept', password: 'mba123', branch: 'MBA' },
            { username: 'mca_dept', password: 'mca123', branch: 'MCA' }
        ];

        console.log('Setting up DEPARTMENT credentials...');
        for (const dept of departments) {
            await connection.query(
                'INSERT INTO admins (username, password) VALUES (?, ?) ON DUPLICATE KEY UPDATE password = ?',
                [dept.username, dept.password, dept.password]
            );
            console.log(`✓ ${dept.branch}: ${dept.username} / ${dept.password}`);
        }

        // Verify all credentials
        console.log('\n=== VERIFICATION ===');
        const [allAdmins] = await connection.query('SELECT id, username FROM admins ORDER BY id');
        console.log(`\nTotal credentials in database: ${allAdmins.length}`);
        console.table(allAdmins);

        console.log('\n✅ All credentials setup successfully!');
        console.log('\nYou can now login with:');
        console.log('  Admin: admin / admin123');
        console.log('  IT Dept: it_dept / it123');
        console.log('  CSE Dept: cse_dept / cse123');
        console.log('  ... and all other departments\n');

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('\nTroubleshooting:');
        console.error('1. Make sure MySQL is running');
        console.error('2. Check .env file has correct DB credentials');
        console.error('3. Ensure examseat_db database exists');
    } finally {
        if (connection) await connection.end();
    }
}

setupAllCredentials();
