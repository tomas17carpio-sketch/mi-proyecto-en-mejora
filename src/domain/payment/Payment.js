/**
 * @fileoverview The Payment Aggregate Root.
 * Represents a payment as a cluster of associated objects (itself) and is the sole source of payment-related domain events.
 * Manages its state transitions and enforces business invariants.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const AggregateRoot = require('../shared/AggregateRoot');
const PaymentStatus = require('./PaymentStatus');
const PaymentProcessedEvent = require('../../application-services/events/events/PaymentProcessedEvent');
const PaymentFailedEvent = require('../../application-services/events/events/PaymentFailedEvent'); // Assuming this event exists

/**
 * Represents a Payment as an Aggregate Root.
 * It orchestrates the payment lifecycle and is the entry point for payment-related business operations.
 */
class Payment extends AggregateRoot {
  /**
   * Creates an instance of a Payment.
   * @param {string|null} [id] - The unique identifier for the payment.
   * @param {string} raffleId - The ID of the raffle this payment is for.
   * @param {string} userId - The ID of the user making the payment.
   * @param {string} paymentMethod - The method used for the payment (e.g., 'pago-movil').
   * @param {Object<string, any>} paymentDetails - The raw details from the payment gateway.
   * @param {Date|null} [createdAt] - The creation timestamp.
   * @param {Date|null} [updatedAt] - The last update timestamp.
   */
  constructor(id, raffleId, userId, paymentMethod, paymentDetails, createdAt, updatedAt) {
    super(id, createdAt, updatedAt);

    // --- Private State Initialization ---
    /**
     * The ID of the raffle this payment is associated with.
     * @type {string}
     * @private
     */
    this._raffleId = raffleId;

    /**
     * The ID of the user who initiated the payment.
     * @type {string}
     * @private
     */
    this._userId = userId;

    /**
     * The payment method used (e.g., 'pago-movil', 'stripe').
     * @type {string}
     * @private
     */
    this._paymentMethod = paymentMethod;

    /**
     * The raw response or data from the payment provider.
     * @type {Object<string, any>}
     * @private
     */
    this._paymentDetails = paymentDetails;

    /**
     * The calculated subtotal amount for the tickets.
     * @type {number}
     * @private
     */
    this._subtotal = 0;

    /**
     * The calculated platform fee amount.
     * @type {number}
     * @private
     */
    this._platformFee = 0;

    /**
     * The final total amount paid by the user.
     * @type {number}
     * @private
     */
    this._totalAmount = 0;

    /**
     * The current status of the payment.
     * @type {PaymentStatus}
     * @private
     */
    this._status = PaymentStatus.PENDING;
  }

  // --- Public Getters for Read-Only Access ---
  /** @returns {string} */
  get raffleId() { return this._raffleId; }
  /** @returns {string} */
  get userId() { return this._userId; }
  /** @returns {string} */
  get paymentMethod() { return this._paymentMethod; }
  /** @returns {Object<string, any>} */
  get paymentDetails() { return this._paymentDetails; }
  /** @returns {number} */
  get subtotal() { return this._subtotal; }
  /** @returns {number} */
  get platformFee() { return this._platformFee; }
  /** @returns {number} */
  get totalAmount() { return this._totalAmount; }
  /** @returns {PaymentStatus} */
  get status() { return this._status; }

  // --- Business Logic / State-Changing Methods ---
  /**
   * Initializes the payment with calculated amounts using the TransactionProcessor.
   * This method is typically called right after the Payment object is created.
   * @param {Object} transactionProcessor - An instance of the TransactionProcessor domain service.
   * @param {number} ticketPrice - The price of a single ticket.
   * @param {number} platformFeePercentage - The platform fee percentage.
   * @returns {void}
   */
  initializeWithTotals(transactionProcessor, ticketPrice, platformFeePercentage) {
    const totals = transactionProcessor.process(this.toObject(), ticketPrice, platformFeePercentage);
    this._subtotal = totals.subtotal;
    this._platformFee = totals.platformFee.amount;
    this._totalAmount = totals.totalAmount;
    this._touch();
  }

  /**
   * Marks the payment as successfully completed.
   * An invariant is checked: the payment must be in PENDING status.
   * This is the final successful state transition.
   */
  markAsCompleted() {
    if (this._status !== PaymentStatus.PENDING) {
      throw new Error('Solo se puede marcar como completado un pago que está en estado PENDIENTE.');
    }
    this._status = PaymentStatus.COMPLETED;
    this._touch();
    this._addDomainEvent(PaymentProcessedEvent, {
      paymentMethod: this._paymentMethod,
      totalAmount: this._totalAmount,
      status: this._status,
    });
  }

  /**
   * Marks the payment as failed.
   * @param {string} reason - A descriptive reason for the failure.
   */
  markAsFailed(reason) {
    if (this._status === PaymentStatus.COMPLETED) {
      throw new Error('No se puede marcar como fallido un pago que ya fue completado.');
    }
    this._status = PaymentStatus.FAILED;
    this._touch();
    this._addDomainEvent(PaymentFailedEvent, {
      reason,
    });
  }

  /**
   * Returns a plain object representation of the Payment aggregate.
   * It extends the base `toObject` method to include payment-specific state.
   * @returns {Object<string, any>} A plain object representation.
   */
  toObject() {
    const baseObject = super.toObject();
    return {
      ...baseObject,
      raffleId: this.raffleId,
      userId: this.userId,
      paymentMethod: this.paymentMethod,
      subtotal: this.subtotal,
      platformFee: this.platformFee,
      totalAmount: this.totalAmount,
      status: this.status.name, // Expose the name of the Value Object
      paymentDetails: this.paymentDetails, // Be careful about exposing sensitive data
    };
  }
}

module.exports = Payment;