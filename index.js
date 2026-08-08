// index.js
require('dotenv').config();
const express = require('express');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));


app.get('/', (req, res) => {
  res.send('Servidor activo. Visita /api/productos para ver los datos.');
});


app.get('/health', async (req, res) => {
  try {
   
    await db.query('SELECT 1');
    res.status(200).json({
      status: 'OK',
      database: 'Conectada',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      database: 'Desconectada',
      error: error.message
    });
  }
});

app.get('/api/productos', async (req, res) => {
  try {
    const resultado = await db.query('SELECT * FROM productos ORDER BY id ASC');
    res.json(resultado.rows);
  } catch (error) {
    console.error('Error al consultar la base de datos:', error.message);
    res.status(500).json({ error: 'Error al obtener los productos' });
  }
});

app.post('/api/productos', async (req, res) => {
  const { nombre, categoria, precio, disponible } = req.body;

  try {
    const queryText = `
      INSERT INTO productos (nombre, categoria, precio, disponible)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    const values = [nombre, categoria, precio, disponible ?? true];

    const resultado = await db.query(queryText, values);
    
    console.log('✅ Producto insertado correctamente en la BD:', resultado.rows[0]);

    res.status(201).json(resultado.rows[0]);
  } catch (error) {
    console.error('Error al insertar el producto:', error.message);
    res.status(500).json({ error: 'Error al guardar el producto' });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});