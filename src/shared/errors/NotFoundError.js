/**
 * Error para recursos no encontrados
 */

const { AppError } = require('./AppError');

class NotFoundError extends AppError {
  /**
   * Constructor
   * @param {string} message - Mensaje de error
   */
  constructor(message = 'Recurso no encontrado') {
    super(message, 404);
  }
}

module.exports = { NotFoundError };