const { body } = require('express-validator');
module.exports = { validatePaymentProcess: [body('amount').isNumeric()] };