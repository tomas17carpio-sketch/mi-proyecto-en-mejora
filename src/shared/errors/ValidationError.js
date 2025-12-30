/**
 * Error para validaciones fallidas
 */

const { AppError } = require('./AppError');

class ValidationError extends AppError {
  /**
   * Constructor
   * @param {string} message - Mensaje de error
   */
  constructor(message = 'Error de validación') {
    super(message, 400);
  }
}

module.exports = { ValidationError };