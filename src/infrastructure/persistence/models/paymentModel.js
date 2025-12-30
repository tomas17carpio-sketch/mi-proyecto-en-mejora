const mongoose = require('mongoose');

/**
 * @typedef {object} Payment
 * @property {mongoose.Types.ObjectId} userId - The ID of the user making the payment.
 * @property {mongoose.Types.ObjectId} raffleId - The ID of the raffle associated with the payment.
 * @property {number} amount - The payment amount.
 * @property {'pending'|'completed'|'failed'|'refunded'} status - The status of the payment.
 * @property {string} paymentProviderId - The transaction ID from the payment provider (e.g., Stripe).
 * @property {Date} createdAt - Timestamp of creation.
 * @property {Date} updatedAt - Timestamp of last update.
 */

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required.'],
      index: true,
    },
    raffleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Raffle',
      required: [true, 'Raffle ID is required.'],
      index: true,
    },
    amount: {
      type: Number,
      required: [true, 'Payment amount is required.'],
      min: [0, 'Amount cannot be negative.'],
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'completed', 'failed', 'refunded'],
        message: 'Payment status is not valid.',
      },
      default: 'pending',
      index: true, // Index for filtering by status
    },
    paymentProviderId: {
      type: String,
      required: false,
      unique: true, // Assuming the provider ID is globally unique
      sparse: true, // Allows multiple documents to have a null value for this field
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false, transform: (doc, ret) => { delete ret._id; } },
  }
);

// --- Static Methods ---
/**
 * Finds all payments for a specific user.
 * @param {mongoose.Types.ObjectId} userId - The ID of the user.
 * @returns {Promise<Payment[]>} - An array of payment documents.
 */
paymentSchema.statics.findByUserId = function(userId) {
  return this.find({ userId }).sort({ createdAt: -1 });
};

/**
 * Finds all payments with a specific status.
 * @param {string} status - The status to filter by.
 * @returns {Promise<Payment[]>} - An array of payment documents.
 */
paymentSchema.statics.findByStatus = function(status) {
  return this.find({ status });
};

/**
 * Finds a payment by its provider-specific transaction ID.
 * @param {string} providerId - The transaction ID from the payment provider.
 * @returns {Promise<Payment|null>} - The payment document or null.
 */
paymentSchema.statics.findByProviderId = function(providerId) {
  return this.findOne({ paymentProviderId: providerId });
};

const PaymentModel = mongoose.model('Payment', paymentSchema);

module.exports = PaymentModel;