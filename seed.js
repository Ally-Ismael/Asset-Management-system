const mysql = require('mysql2');
const bcrypt = require('bcrypt');

// Create a connection pool
const pool = mysql.createPool({
  host: '127.0.0.1',
  user: 'root',
  password: '', // add your password if you have one
  database: 'asset_management_system',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Hash function using bcrypt
async function hashPassword(password) {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

// Default users data (without hashed passwords yet)
const userData = [
  {
    username: 'louwS@namwater.com.na',
    plainPassword: 'ICT12345678',
    firstname: 'Shadie',
    surname: 'Louw',
    email: 'louwS@namwater.com.na',
    role: 'admin'
  },
  {
    username: 'tjivikuaM@namwater.com.na',
    plainPassword: 'ICT87654321',
    firstname: 'Tjivikua',
    surname: 'Mc-Claude',
    email: 'tjivikuaM@namwater.com.na',
    role: 'admin'
  },
  {
    username: 'AssetmanagementAD',
    plainPassword: 'NamwaterassetM@654321',
    firstname: 'Asset',
    surname: 'Management',
    email: 'assetmanagement@namwater.com.na',
    role: 'admin'
  },
  {
    username: 'shihepoV@namwater.com.na',
    plainPassword: 'ICT87654321',
    firstname: 'Veronika',
    surname: 'Shihepo',
    email: 'shihepoV@namwater.com.na',
    role: 'admin'
  },
  {
    username: 'officer1@namwater.com.na',
    plainPassword: 'Officer@ICT54321',
    role: 'officer',
    name: 'Entrance Officer 1'
  },
  {
    username: 'officer2@namwater.com.na',
    plainPassword: 'Officer@ICT01234',
    role: 'officer',
    name: 'Entrance Officer 2'
  }
];

// Async seeding function
async function seedUsers() {
  const connection = await new Promise((resolve, reject) => {
    pool.getConnection((err, connection) => {
      if (err) reject(err);
      else resolve(connection);
    });
  });

  console.log('Connected to MariaDB database!');

  try {
    // Add role column if not exists
    await new Promise((resolve, reject) => {
      connection.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS role VARCHAR(50) DEFAULT 'user'`, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    console.log('Role column added or already exists.');

    // Hash passwords and insert users
    for (const user of userData) {
      const hashedPassword = await hashPassword(user.plainPassword);
      const query = `INSERT IGNORE INTO users (username, password, firstname, surname, email, role) VALUES (?, ?, ?, ?, ?, ?)`;
      const values = [user.username, hashedPassword, user.firstname || null, user.surname || null, user.email || user.username, user.role];

      await new Promise((resolve, reject) => {
        connection.query(query, values, (err, results) => {
          if (err) reject(err);
          else {
            if (results.affectedRows > 0) {
              console.log(`User ${user.username} inserted.`);
            } else {
              console.log(`User ${user.username} already exists.`);
            }
            resolve();
          }
        });
      });
    }

    console.log('Seeding complete.');
  } catch (error) {
    console.error('Seeding error:', error);
  } finally {
    connection.release();
    pool.end();
  }
}

// Run seeding
seedUsers().catch(console.error);
