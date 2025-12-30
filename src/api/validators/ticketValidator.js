const { body } = require('express-validator');
module.exports = { validateTicketPurchase: [body('raffleId').notEmpty()] };