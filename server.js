const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Allow JSON data and serve HTML files from this folder
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// 1. Create/Connect to SQLite Database file (farmers.db)
const db = new sqlite3.Database('./farmers.db', (err) => {
    if (err) {
        console.error('Database error:', err.message);
    } else {
        console.log('Connected to SQLite database.');
        // Create table automatically if it doesn't exist
        db.run(`
            CREATE TABLE IF NOT EXISTS farmer_requests (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                village TEXT NOT NULL,
                latitude REAL NOT NULL,
                longitude REAL NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);
    }
});

// 2. Receive data from webpage and save to database
app.post('/api/save-status', (req, res) => {
    const { name, village, latitude, longitude } = req.body;

    if (!name || !village || latitude === undefined || longitude === undefined) {
        return res.status(400).json({ error: 'All fields and location are required.' });
    }

    const sql = `INSERT INTO farmer_requests (name, village, latitude, longitude) VALUES (?, ?, ?, ?)`;
    db.run(sql, [name, village, latitude, longitude], function (err) {
        if (err) {
            return res.status(500).json({ error: 'Failed to save to database.' });
        }
        console.log(`Saved -> Name: ${name}, Village: ${village}, Lat: ${latitude}, Lng: ${longitude}`);
        res.status(200).json({ message: 'Saved successfully!', id: this.lastID });
    });
});

// 3. View all saved database records in browser
app.get('/api/records', (req, res) => {
    db.all(`SELECT * FROM farmer_requests ORDER BY created_at DESC`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Server is running! Open http://localhost:${PORT}`);
});
