/**
 * Rutas de administración
 * Maneja las operaciones administrativas del sistema
 */

const express = require('express');
const router = express.Router();

// Importar middleware de autenticación y administración
const { authenticate } = require('../middleware/security/auth');
const { authorizeAdmin } = require('../middleware/security/rbac');

// Importar controladores
const adminController = require('../../../application/controllers/adminController');

// Todas las rutas de administración requieren autenticación y autorización
router.use(authenticate);
router.use(authorizeAdmin);

// Rutas de administración de usuarios
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserById);
router.put('/users/:id', adminController.updateUser);
router.delete('/users/:id', adminController.deleteUser);

// Rutas de administración de rifas
router.get('/raffles/all', adminController.getAllRafflesAdmin);
router.put('/raffles/:id/approve', adminController.approveRaffle);
router.put('/raffles/:id/reject', adminController.rejectRaffle);

// Rutas de administración de pagos
router.get('/payments/all', adminController.getAllPayments);
router.put('/payments/:id/approve', adminController.approvePayment);
router.put('/payments/:id/reject', adminController.rejectPayment);

// Rutas de estadísticas y reportes
router.get('/statistics', adminController.getSystemStatistics);
router.get('/reports/users', adminController.generateUserReport);
router.get('/reports/raffles', adminController.generateRaffleReport);
router.get('/reports/payments', adminController.generatePaymentReport);

module.exports = router;