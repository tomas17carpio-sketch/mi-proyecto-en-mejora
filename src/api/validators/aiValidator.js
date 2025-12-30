const { body } = require('express-validator');
module.exports = { validateAIRequest: [body('prompt').notEmpty()] };