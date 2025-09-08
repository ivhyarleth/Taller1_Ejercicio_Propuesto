// server.js
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Conexión SQLite (archivo local)
const db = new sqlite3.Database('./gatitos.sqlite');

// Crear tabla si no existe
db.run(`
  CREATE TABLE IF NOT EXISTS gatos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    edad INTEGER NOT NULL,
    color TEXT NOT NULL
  )
`);

// -------------------- RUTAS REST --------------------

// GET todos los gatitos
app.get('/api/gatos', (req, res) => {
  db.all('SELECT * FROM gatos', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// GET un gatito por id
app.get('/api/gatos/:id', (req, res) => {
  db.get('SELECT * FROM gatos WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'Gatito no encontrado' });
    res.json(row);
  });
});

// POST crear un gatito
app.post('/api/gatos', (req, res) => {
  const { nombre, edad, color } = req.body;
  if (!nombre || !edad || !color) {
    return res.status(400).json({ error: 'Faltan datos: nombre, edad, color' });
  }

  db.run(
    'INSERT INTO gatos (nombre, edad, color) VALUES (?, ?, ?)',
    [nombre, edad, color],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({ id: this.lastID, nombre, edad, color });
    }
  );
});

// PUT actualizar un gatito
app.put('/api/gatos/:id', (req, res) => {
  const { nombre, edad, color } = req.body;
  db.run(
    'UPDATE gatos SET nombre = ?, edad = ?, color = ? WHERE id = ?',
    [nombre, edad, color, req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'No encontrado' });
      res.json({ id: req.params.id, nombre, edad, color });
    }
  );
});

// DELETE borrar un gatito
app.delete('/api/gatos/:id', (req, res) => {
  db.run('DELETE FROM gatos WHERE id = ?', [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'No encontrado' });
    res.status(204).send();
  });
});

// ---------------------------------------------------

app.listen(PORT, () => {
  console.log(`API de gatitos en http://localhost:${PORT}`);
});
