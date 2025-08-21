import sqlite3 from 'sqlite3';
import bcrypt from 'bcrypt';

const DBSOURCE = "db.sqlite";

// Use verbose to get more detailed error logging
const sqlite = sqlite3.verbose();

const db = new sqlite.Database(DBSOURCE, (err) => {
    if (err) {
      console.error(err.message);
      throw err;
    } else {
        console.log('Connected to the SQLite database.');
        db.run(`CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE, 
            password TEXT, 
            CONSTRAINT email_unique UNIQUE (email)
            )`,
        (err) => {
            if (err) {
                // Error creating table
                console.error("Error creating table", err);
                return;
            }
            
            // Table just created or already exists, check for the default user
            const checkUser = 'SELECT * FROM users WHERE email = ?';
            db.get(checkUser, ['m@example.com'], (err, row) => {
                if (err) {
                    console.error("Error checking for user", err);
                    return;
                }

                if (!row) {
                    // User doesn't exist, so insert them
                    const salt = bcrypt.genSaltSync(10);
                    const insert = 'INSERT INTO users (email, password) VALUES (?,?)';
                    db.run(insert, ["m@example.com", bcrypt.hashSync("password", salt)]);
                    console.log('Default user created.');
                }
            });
        });
    }
});

export default db;
