/**
 * Rutas de pagos
 * Maneja las operaciones de pago y procesamiento
 */

const express = require('express');
const router = express.Router();

// Importar middleware de autenticación y validación
const { authenticate } = require('../middleware/security/auth');
const { validatePaymentProcess } = require('../middleware/../../validators/');

// Importar controladores
const paymentController = require('../../../application/controllers/paymentController');

// Rutas de webhook (públicas)
router.post('/webhook/stripe', paymentController.stripeWebhook);
router.post('/webhook/paypal', paymentController.paypalWebhook);

// Rutas protegidas
router.use(authenticate);

// Rutas de pagos
router.post('/process', validatePaymentProcess, paymentController.processPayment);
router.get('/user/:userId', paymentController.getUserPayments);
router.get('/:paymentId', paymentController.getPaymentById);
router.post('/:paymentId/refund', paymentController.refundPayment);

module.exports = router;