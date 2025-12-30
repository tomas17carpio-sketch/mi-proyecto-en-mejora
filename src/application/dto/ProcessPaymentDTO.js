/**
 * @fileoverview DTO for processing a payment confirmation (e.g., from an admin).
 * @author Your AI Assistant
 * @version 1.0.0
 */

const Joi = require('joi');
const BaseDTO = require('./BaseDTO');

class ProcessPaymentDTO extends BaseDTO {
  constructor(requestBody) {
    const schema = Joi.object({
      raffleId: Joi.string().uuid().required(),
      userId: Joi.string().uuid().required(),
      ticketNumbers: Joi.array().items(Joi.number().integer().positive()).min(1).required(),
      transactionId: Joi.string().required(), // ID from the payment provider (e.g., bank reference)
      amount: Joi.number().positive().precision(2).required(),
      status: Joi.string().valid('completed', 'failed').required(),
      proofImageUrl: Joi.string().uri().optional(), // URL to the proof of payment image
    });

    super(requestBody, schema);
  }
}

module.exports = ProcessPaymentDTO;