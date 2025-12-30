/**
 * @fileoverview DTO for purchasing tickets.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const Joi = require('joi');
const BaseDTO = require('./BaseDTO');

class PurchaseTicketDTO extends BaseDTO {
  constructor(requestBody) {
    const schema = Joi.object({
      raffleId: Joi.string().uuid().required().messages({
        'string.guid': 'El ID de la rifa no es un UUID válido.',
        'any.required': 'El ID de la rifa es requerido.',
      }),
      ticketNumbers: Joi.array()
        .items(Joi.number().integer().positive())
        .min(1)
        .unique()
        .required()
        .messages({
          'array.min': 'Debes seleccionar al menos un ticket.',
          'array.unique': 'Los números de ticket deben ser únicos.',
          'any.required': 'La lista de números de ticket es requerida.',
        }),
      paymentMethod: Joi.string().valid('pago-movil').required().messages({
          'any.only': 'El método de pago debe ser "pago-movil".',
          'any.required': 'El método de pago es requerido.',
        }),
    });

    super(requestBody, schema);
  }
}

module.exports = PurchaseTicketDTO;