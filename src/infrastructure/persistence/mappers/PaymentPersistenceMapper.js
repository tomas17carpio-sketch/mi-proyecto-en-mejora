/**
 * @fileoverview Mapper between the Payment persistence model and the Payment domain entity.
 */

/**
 * Represents a Payment entity in the domain layer.
 * @typedef {object} PaymentDomain
 * @property {string} id - The unique identifier.
 * @property {string} userId - The ID of the user who made the payment.
 * @property {string} raffleId - The ID of the associated raffle.
 * @property {number} amount - The payment amount.
 * @property {'pending'|'completed'|'failed'|'refunded'} status - The payment status.
 * @property {string|null} paymentProviderId - The transaction ID from the payment provider.
 * @property {Date} createdAt - The creation timestamp.
 */

class PaymentPersistenceMapper {
  /**
   * Converts a Payment persistence model instance to a Payment domain entity.
   * @param {import('../models/PaymentModel')} paymentDocument - The Mongoose payment document.
   * @returns {PaymentDomain|null} The corresponding domain entity or null.
   */
  static toDomain(paymentDocument) {
    if (!paymentDocument) {
      return null;
    }

    const { _id, __v, userId, raffleId, ...paymentObject } = paymentDocument.toObject();

    return {
      id: _id.toString(),
      userId: userId.toString(),
      raffleId: raffleId.toString(),
      ...paymentObject,
    };
  }

  /**
   * Converts a Payment domain entity to a format suitable for persistence.
   * @param {PaymentDomain} paymentEntity - The domain payment entity.
   * @returns {object} An object with the fields to be persisted.
   */
  static toPersistence(paymentEntity) {
    if (!paymentEntity) {
      return null;
    }

    const { id, userId, raffleId, ...persistenceData } = paymentEntity;

    return {
      ...persistenceData,
      userId,
      raffleId,
    };
  }
}

module.exports = PaymentPersistenceMapper;