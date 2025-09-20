// backend/database.js

const sqlite3 = require('sqlite3').verbose();

// 'quotes.db' නමින් database file එකක් සාදයි.
const db = new sqlite3.Database('./quotes.db', (err) => {
    if (err) {
        console.error(err.message);
    }
    console.log('Connected to the quotes.db database.');
});

// quotes table එක නිර්මාණය කිරීමේ command එක
const createTableSql = `
CREATE TABLE IF NOT EXISTS quotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_name TEXT NOT NULL,
    project_type TEXT,
    total_price REAL,
    created_at TEXT,
    quote_data TEXT 
);`;

db.run(createTableSql, (err) => {
    if (err) {
        console.error("Error creating table", err.message);
    } else {
        console.log("Table 'quotes' is ready.");
    }
});

// සම්බන්ධතාවය වසා දැමීම
db.close();