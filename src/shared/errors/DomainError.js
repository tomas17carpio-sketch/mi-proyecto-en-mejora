const AppError = require('./AppError');

/**
 * Represents an error that occurs due to a violation of a business rule.
 * These are logical errors within the application's domain.
 * Example: Trying to buy a ticket for a raffle that has already finished.
 */
class DomainError extends AppError {
  /**
   * Creates a DomainError.
   * @param {string} message - The error message describing the business rule violation.
   */
  constructor(message) {
    // Domain errors are typically client-side issues (400 Bad Request)
    super(message, 400);
    this.name = 'DomainError';
  }
}

module.exports = DomainError;