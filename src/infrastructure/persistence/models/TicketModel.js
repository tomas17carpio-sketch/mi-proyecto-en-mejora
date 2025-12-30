const mongoose = require('mongoose');

/**
 * @typedef {object} Ticket
 * @property {mongoose.Types.ObjectId} raffleId - The ID of the associated raffle.
 * @property {mongoose.Types.ObjectId} userId - The ID of the user who owns the ticket.
 * @property {number} ticketNumber - The unique number of the ticket within the raffle.
 * @property {boolean} [isWinner=false] - Flag indicating if this is the winning ticket.
 * @property {Date} purchasedAt - The timestamp when the ticket was purchased.
 */

const ticketSchema = new mongoose.Schema(
  {
    raffleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Raffle',
      required: [true, 'Raffle ID is required.'],
      index: true, // Index for finding tickets by raffle
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required.'],
      index: true, // Index for finding tickets by user
    },
    ticketNumber: {
      type: Number,
      required: [true, 'Ticket number is required.'],
      min: [1, 'Ticket number must be positive.'],
    },
    isWinner: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false, transform: (doc, ret) => { delete ret._id; } },
  }
);

// --- Compound Unique Index ---
// Ensures that a ticket number is unique within a single raffle.
// This is a critical business rule enforced at the database level.
ticketSchema.index({ raffleId: 1, ticketNumber: 1 }, { unique: true });

// --- Static Methods ---
/**
 * Finds all tickets owned by a specific user.
 * @param {mongoose.Types.ObjectId} userId - The ID of the user.
 * @returns {Promise<Ticket[]>} - An array of ticket documents.
 */
ticketSchema.statics.findByUserId = function(userId) {
  return this.find({ userId }).populate('raffleId', 'title endDate'); // Populate with relevant raffle info
};

/**
 * Finds all tickets for a specific raffle.
 * @param {mongoose.Types.ObjectId} raffleId - The ID of the raffle.
 * @returns {Promise<Ticket[]>} - An array of ticket documents.
 */
ticketSchema.statics.findByRaffleId = function(raffleId) {
  return this.find({ raffleId }).populate('userId', 'name email');
};

/**
 * Counts the total number of tickets sold for a given raffle.
 * @param {mongoose.Types.ObjectId} raffleId - The ID of the raffle.
 * @returns {Promise<number>} - The total count of tickets.
 */
ticketSchema.statics.countSoldTickets = function(raffleId) {
  return this.countDocuments({ raffleId });
};

const TicketModel = mongoose.model('Ticket', ticketSchema);

module.exports = TicketModel;