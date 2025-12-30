/**
 * @fileoverview Event dispatched when a payment is confirmed and processed.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const DomainEvent = require('../../../domain/shared/DomainEvent');

/**
 * Represents the event of a payment being successfully processed.
 */
class PaymentProcessedEvent extends DomainEvent {
  /**
   * Creates an instance of a PaymentProcessedEvent.
   * @param {string} aggregateId - The ID of the Payment aggregate.
   * @param {Object<string, any>} paymentData - The data related to the payment.
   */
  constructor(aggregateId, paymentData) {
    super('PaymentProcessed', aggregateId, {
      raffleId: paymentData.raffleId,
      userId: paymentData.userId,
      amount: paymentData.amount,
      currency: paymentData.currency || 'VES',
      transactionId: paymentData.transactionId, // ID from payment provider
      status: paymentData.status, // e.g., 'completed'
    });
  }
}

module.exports = PaymentProcessedEvent;