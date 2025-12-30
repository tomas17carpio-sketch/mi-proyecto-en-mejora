// src/api/routes/v1/index.js
const express = require('express');
const router = express.Router();

// Importar y montar las rutas específicas de la v1
const authRoutes = require('./authRoutes');
const raffleRoutes = require('./raffleRoutes');
const ticketRoutes = require('./ticketRoutes');
const paymentRoutes = require('./paymentRoutes');
const adminRoutes = require('./adminRoutes');
const aiRoutes = require('./aiRoutes');

// Montar las rutas bajo sus respectivos paths
router.use('/auth', authRoutes);
router.use('/raffles', raffleRoutes);
router.use('/tickets', ticketRoutes);
router.use('/payments', paymentRoutes);
router.use('/admin', adminRoutes);
router.use('/ai', aiRoutes);

// Ruta de prueba para la v1
router.get('/', (req, res) => {
  res.json({ message: 'API V1 is working' });
});

module.exports = router;