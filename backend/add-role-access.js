const mysql = require('mysql2/promise');
require('dotenv').config();

async function addRoleBasedAccess() {
    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('✓ Connected to database\n');
        console.log('Adding role and department columns...\n');

        // Add columns
        try {
            await connection.query(`
                ALTER TABLE admins 
                ADD COLUMN role ENUM('admin', 'department') DEFAULT 'admin' AFTER password
            `);
            console.log('✓ Added role column');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('⚠ Role column already exists');
            } else throw err;
        }

        try {
            await connection.query(`
                ALTER TABLE admins 
                ADD COLUMN department VARCHAR(50) AFTER role
            `);
            console.log('✓ Added department column\n');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('⚠ Department column already exists\n');
            } else throw err;
        }

        // Update admin user
        await connection.query(
            "UPDATE admins SET role = 'admin', department = NULL WHERE username = 'admin'"
        );
        console.log('✓ Updated admin user');

        // Update department users
        const departments = [
            { username: 'cse_dept', dept: 'CSE' },
            { username: 'ece_dept', dept: 'ECE' },
            { username: 'eee_dept', dept: 'EEE' },
            { username: 'mech_dept', dept: 'MECH' },
            { username: 'civil_dept', dept: 'CIVIL' },
            { username: 'it_dept', dept: 'IT' },
            { username: 'csm_dept', dept: 'CSM' },
            { username: 'csd_dept', dept: 'CSD' },
            { username: 'diploma_dept', dept: 'DIPLOMA' },
            { username: 'mtech_dept', dept: 'MTECH' },
            { username: 'mba_dept', dept: 'MBA' },
            { username: 'mca_dept', dept: 'MCA' }
        ];

        for (const d of departments) {
            await connection.query(
                "UPDATE admins SET role = 'department', department = ? WHERE username = ?",
                [d.dept, d.username]
            );
        }
        console.log('✓ Updated all department users\n');

        // Verify
        const [users] = await connection.query(
            'SELECT id, username, role, department FROM admins ORDER BY role, username'
        );

        console.log('=== VERIFICATION ===\n');
        console.table(users);

        console.log('\n✅ Role-based access control setup complete!');
        console.log('\nAccess levels:');
        console.log('  - admin: Full access to all blocks and data');
        console.log('  - department users: Access only to their department data\n');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

addRoleBasedAccess();
