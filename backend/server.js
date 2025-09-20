// backend/server.js (Updated)

const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose(); // SQLite import කිරීම

const app = express();
const PORT = 3000;

// Database එකට සම්බන්ධ වීම
const db = new sqlite3.Database('./quotes.db', (err) => {
    if (err) {
        console.error(err.message);
    }
    console.log('Connected to the quotes.db database.');
});

app.use(cors());
app.use(express.json());

// '/save-quote' route එක යාවත්කාලීන කිරීම
app.post('/save-quote', (req, res) => {
    const quoteData = req.body;
    console.log('Received Quote Data:', quoteData);

    // SQL INSERT command එක
    const sql = `INSERT INTO quotes (client_name, project_type, total_price, created_at, quote_data) VALUES (?, ?, ?, ?, ?)`;
    
    // දත්ත පෙළගැස්වීම
    const params = [
        quoteData.clientName,
        quoteData.projectType,
        quoteData.totalPrice,
        quoteData.createdAt,
        JSON.stringify(quoteData) // සම්පූර්ණ quote object එක text එකක් ලෙස save කිරීම
    ];

    // Command එක database එකේ run කිරීම
    db.run(sql, params, function(err) {
        if (err) {
            console.error("Database error:", err.message);
            res.status(500).json({ error: err.message });
            return;
        }
        // සාර්ථකව save වූ බවට frontend එකට පණිවිඩයක් යැවීම
        console.log(`A new quote has been inserted with rowid ${this.lastID}`);
        res.status(200).json({ message: 'Quote saved successfully!', id: this.lastID });
    });
});

// අලුත් GET route එක: Database එකෙන් සියලුම quotes ලබා දීමට
app.get('/get-quotes', (req, res) => {
  const sql = "SELECT id, client_name, project_type, total_price, created_at FROM quotes ORDER BY created_at DESC";

  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error("Database error:", err.message);
      res.status(500).json({ error: err.message });
      return;
    }
    // සොයාගත් දත්ත නැවත frontend එකට යැවීම
    res.status(200).json({ quotes: rows });
  });
});
// අලුත් DELETE route එක: නිශ්චිත ID එකක් ඇති quote එකක් මකා දැමීමට
app.delete('/delete-quote/:id', (req, res) => {
  const id = req.params.id;
  const sql = 'DELETE FROM quotes WHERE id = ?';

  db.run(sql, id, function(err) {
    if (err) {
      console.error("Database error:", err.message);
      res.status(500).json({ error: err.message });
      return;
    }
    // සාර්ථකව මකා දැමූ බවට පණිවිඩයක් යැවීම
    res.status(200).json({ message: `Quote #${id} has been deleted.`, changes: this.changes });
  });
});
// අලුත් PUT route එක: නිශ්චිත ID එකක් ඇති quote එකක් update කිරීමට
app.put('/update-quote/:id', (req, res) => {
  const id = req.params.id;
  const quoteData = req.body;

  const sql = `UPDATE quotes SET 
                  client_name = ?,
                  project_type = ?,
                  total_price = ?,
                  created_at = ?,
                  quote_data = ?
               WHERE id = ?`;

  const params = [
      quoteData.clientName,
      quoteData.projectType,
      quoteData.totalPrice,
      quoteData.createdAt,
      JSON.stringify(quoteData),
      id
  ];

  db.run(sql, params, function(err) {
      if (err) {
          console.error("Database error:", err.message);
          res.status(500).json({ error: err.message });
          return;
      }
      console.log(`Quote with ID ${id} has been updated.`);
      res.status(200).json({ message: 'Quote updated successfully!' });
  });
});
app.listen(PORT, () => {
  console.log(`Server is listening on http://localhost:${PORT}`);
});