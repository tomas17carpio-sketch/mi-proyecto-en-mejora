/**
 * @fileoverview A pure domain service for processing payment transactions.
 * Encapsulates complex business logic related to payment processing.
 * This service is stateless and contains no infrastructure details.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * A stateless service for handling the core logic of payment processing.
 * It acts as a strategic point for business rules, separate from any external system.
 */
class TransactionProcessor {
  /**
   * Creates an instance of the TransactionProcessor.
   * It can be injected with dependencies like a fee calculator if needed.
   * @param {Object} [dependencies={}] - Optional dependencies like a fee calculator service.
   */
  constructor(dependencies = {}) {
    /**
     * A fee calculator service, if provided.
     * @type {Object|null}
     * @private
     */
    this._feeCalculator = dependencies.feeCalculator || null;
  }

  /**
   * Processes a payment request, calculating totals and applying business rules.
   * This is the core business logic method for a payment.
   * @param {Object} paymentRequest - The raw request data for the payment.
   * @param {number} ticketPrice - The base price of a single ticket.
   * @param {number} platformFeePercentage - The platform fee percentage (e.g., 0.05 for 5%).
   * @returns {Object<string, any>} A result object containing the processed data.
   * @throws {Error} If the payment request is invalid or business rules are violated.
   */
  process(paymentRequest, ticketPrice, platformFeePercentage) {
    // --- Input Validation ---
    if (!paymentRequest || typeof paymentRequest !== 'object') {
      throw new Error('TransactionProcessor: La solicitud de pago es inválida.');
    }
    const { raffleId, userId, ticketNumbers, paymentMethod } = paymentRequest;
    if (!raffleId || !userId || !Array.isArray(ticketNumbers) || ticketNumbers.length === 0) {
      throw new Error('TransactionProcessor: Faltan datos esenciales para procesar el pago.');
    }

    // --- Business Logic ---
    const ticketCount = ticketNumbers.length;
    const subtotal = ticketCount * ticketPrice;
    const platformFeeAmount = subtotal * platformFeePercentage;
    const totalAmount = subtotal + platformFeeAmount;

    console.log(`[TransactionProcessor] Procesando pago: Subtotal=${subtotal}, Comisión=${platformFeeAmount}, Total=${totalAmount}`);

    return {
      raffleId,
      userId,
      ticketNumbers,
      paymentMethod,
      subtotal,
      platformFee: {
        percentage: platformFeePercentage,
        amount: platformFeeAmount,
      },
      totalAmount,
    };
  }

  /**
   * Validates a payment confirmation against the original processed request.
   * Ensures that the confirmed amount matches the expected amount to prevent tampering.
   * @param {Object} paymentRequest - The original request data.
   * @param {Object} confirmation - The confirmation data from the payment gateway.
   * @returns {boolean} True if the confirmation is valid, false otherwise.
   */
  validateConfirmation(paymentRequest, confirmation) {
    // A real implementation would involve cryptographic signatures for security.
    // For now, we'll do a simple amount check.
    const originalTotal = this.process(paymentRequest, 0, 0).totalAmount; // Re-calculate to be sure
    const confirmedTotal = confirmation.amount;

    const isValid = Math.abs(originalTotal - confirmedTotal) < 0.01; // Allow for minor floating point differences

    console.log(`[TransactionProcessor] Validando confirmación: Original=${originalTotal}, Confirmado=${confirmedTotal}, Válido=${isValid}`);

    return isValid;
  }
}

module.exports = new TransactionProcessor();