/**
 * @fileoverview Validation rules for raffle-related endpoints.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const { body } = require('express-validator');

const validateRaffleCreation = [
  body('title')
    .trim()
    .isLength({ min: 5, max: 100 })
    .withMessage('El título debe tener entre 5 y 100 caracteres.')
    .escape(),
  body('description')
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage('La descripción debe tener entre 10 y 500 caracteres.')
    .escape(),
  body('ticketPrice')
    .isFloat({ gt: 0 })
    .withMessage('El precio del ticket debe ser un número positivo.')
    .toFloat(),
  body('totalTickets')
    .isInt({ gt: 0, lte: 10000 })
    .withMessage('El número total de tickets debe estar entre 1 y 10000.')
    .toInt(),
  body('drawDate')
    .isISO8601()
    .withMessage('La fecha del sorteo debe ser una fecha válida (ISO 8601).')
    .custom((value) => {
      const drawDate = new Date(value);
      if (drawDate <= new Date()) {
        throw new Error('La fecha del sorteo debe ser futura.');
      }
      return true;
    }),
];

module.exports = {
  validateRaffleCreation,
};