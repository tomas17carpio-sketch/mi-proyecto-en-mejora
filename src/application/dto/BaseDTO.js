/**
 * @fileoverview Base class for all Data Transfer Objects (DTOs).
 * Provides a robust, self-validating mechanism for transforming raw request bodies.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const Joi = require('joi');
const { ValidationError } = require('../../../shared/errors/ValidationError');

/**
 * Base class for all DTOs.
 * It takes raw data, validates it against a Joi schema, and sanitizes it.
 */
class BaseDTO {
  /**
   * Creates an instance of a DTO.
   * @param {Object<string, any>} data - The raw data to be validated (e.g., req.body).
   * @param {Joi.Schema} schema - The Joi schema to validate the data against.
   * @throws {ValidationError} If the data does not conform to the schema.
   */
  constructor(data, schema) {
    if (!data || typeof data !== 'object') {
      throw new ValidationError('Los datos de entrada deben ser un objeto válido.');
    }

    // --- Validation ---
    const { error, value } = schema.validate(data, {
      abortEarly: false, // Report all errors, not just the first one
      allowUnknown: false, // Fail on unexpected keys
      stripUnknown: true, // Remove unexpected keys
    });

    if (error) {
      const errorMessages = error.details.map(detail => detail.message);
      throw new ValidationError(`Datos de entrada inválidos: ${errorMessages.join(', ')}`);
    }

    // --- Sanitization and Assignment ---
    // The 'value' from Joi is already sanitized and stripped of unknown keys.
    // We assign these validated properties to the DTO instance.
    Object.assign(this, value);
  }

  /**
   * Returns a plain object representation of the DTO.
   * Useful for passing the validated data to services.
   * @returns {Object<string, any>} A plain object with validated data.
   */
  toObject() {
    // Use a simple spread to create a plain object copy.
    return { ...this };
  }
}

module.exports = BaseDTO;