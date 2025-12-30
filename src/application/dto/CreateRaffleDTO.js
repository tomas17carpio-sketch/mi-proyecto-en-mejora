/**
 * @fileoverview DTO for creating a new raffle.
 * Defines and validates the data structure required for raffle creation.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const Joi = require('joi');
const BaseDTO = require('./BaseDTO');

/**
 * Represents the data required to create a new Raffle.
 * Extends BaseDTO to inherit self-validation capabilities.
 */
class CreateRaffleDTO extends BaseDTO {
  /**
   * Creates an instance of CreateRaffleDTO from raw request data.
   * The constructor of the base class handles the validation logic.
   * @param {Object<string, any>} requestBody - The raw request body.
   */
  constructor(requestBody) {
    // --- Schema Definition ---
    // This schema is the single source of truth for what a 'create raffle' payload should look like.
    const schema = Joi.object({
      title: Joi.string()
        .trim()
        .min(5)
        .max(100)
        .required()
        .messages({
          'string.empty': 'El título no puede estar vacío.',
          'string.min': 'El título debe tener al menos 5 caracteres.',
          'string.max': 'El título no puede exceder los 100 caracteres.',
          'any.required': 'El título es un campo requerido.',
        }),
        
      description: Joi.string()
        .trim()
        .min(10)
        .max(1000)
        .required()
        .messages({
          'string.empty': 'La descripción no puede estar vacía.',
          'string.min': 'La descripción debe tener al menos 10 caracteres.',
          'string.max': 'La descripción no puede exceder los 1000 caracteres.',
          'any.required': 'La descripción es un campo requerida.',
        }),

      ticketPrice: Joi.number()
        .positive()
        .precision(2) // Ensures it's a valid price format
        .required()
        .messages({
          'number.positive': 'El precio del ticket debe ser un número positivo.',
          'any.required': 'El precio del ticket es un campo requerido.',
        }),

      totalTickets: Joi.number()
        .integer()
        .min(1)
        .max(10000)
        .required()
        .messages({
          'number.min': 'El número total de tickets debe ser al menos 1.',
          'number.max': 'El número total de tickets no puede exceder 10000.',
          'any.required': 'El número total de tickets es un campo requerido.',
        }),

      drawDate: Joi.date()
        .iso()
        .min('now') // Must be in the future
        .required()
        .messages({
          'date.format': 'La fecha del sorteo debe tener un formato válido (ISO 8601).',
          'date.min': 'La fecha del sorteo debe ser una fecha futura.',
          'any.required': 'La fecha del sorteo es un campo requerida.',
        }),
    });

    // Call the parent constructor with data and schema
    super(requestBody, schema);
  }
}

module.exports = CreateRaffleDTO;