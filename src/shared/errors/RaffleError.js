const DomainError = require('./DomainError');

/**
 * A specific domain error for all raffle-related business logic violations.
 * This allows for more granular error handling if needed.
 */
class RaffleError extends DomainError {
  constructor(message) {
    super(message);
    this.name = 'RaffleError';
  }
}

module.exports = RaffleError;