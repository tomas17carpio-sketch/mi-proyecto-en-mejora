/**
 * Router principal de la API
 * Agrupa todas las rutas de la API
 */

const express = require('express');
const router = express.Router();

// Importar rutas de versión
const v1Routes = require('./v1');

// Usar rutas de versión
router.use('/v1', v1Routes);

// Ruta por defecto
router.get('/', (req, res) => {
  res.json({
    message: 'API de Rifas',
    version: '1.0.0',
    documentation: '/api/docs'
  });
});

module.exports = router;