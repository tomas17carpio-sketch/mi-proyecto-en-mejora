/**
 * Rutas de tickets
 * Maneja las operaciones de compra y gestión de tickets
 */

const express = require('express');
const router = express.Router();

// Importar middleware de autenticación y validación
const { authenticate } = require('../middleware/security/auth');
const { validateTicketPurchase } = require('../middleware/../../validators/');

// Importar controladores
const ticketController = require('../../../application/controllers/ticketController');

// Todas las rutas de tickets requieren autenticación
router.use(authenticate);

// Rutas de tickets
router.get('/user/:userId', ticketController.getUserTickets);
router.get('/raffle/:raffleId', ticketController.getRaffleTickets);
router.post('/purchase', validateTicketPurchase, ticketController.purchaseTickets);
router.post('/reserve', ticketController.reserveTickets);
router.delete('/reserve/:reservationId', ticketController.cancelReservation);
router.get('/:ticketNumber/verify', ticketController.verifyTicket);

module.exports = router;