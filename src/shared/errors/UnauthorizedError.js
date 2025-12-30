/**
 * Error para accesos no autorizados
 */

const { AppError } = require('./AppError');

class UnauthorizedError extends AppError {
  /**
   * Constructor
   * @param {string} message - Mensaje de error
   */
  constructor(message = 'No autorizado') {
    super(message, 401);
  }
}

module.exports = { UnauthorizedError };