const mongoose = require('mongoose');

/**
 * @typedef {object} Raffle
 * @property {string} title - The title of the raffle.
 * @property {string} description - A detailed description.
 * @property {string} prize - The prize description.
 * @property {number} totalTickets - The total number of tickets available.
 * @property {number} ticketPrice - The price of a single ticket.
 * @property {Date} startDate - The date and time the raffle starts.
 * @property {Date} endDate - The date and time the raffle ends.
 * @property {boolean} [isActive=true] - Flag to enable/disable the raffle.
 * @property {mongoose.Types.ObjectId|null} winnerId - The ID of the winning user.
 * @property {Date} createdAt - Timestamp of creation.
 * @property {Date} updatedAt - Timestamp of last update.
 */

const raffleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Raffle title is required.'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Raffle description is required.'],
    },
    prize: {
      type: String,
      required: [true, 'Prize description is required.'],
    },
    totalTickets: {
      type: Number,
      required: [true, 'Total number of tickets is required.'],
      min: [1, 'There must be at least one ticket.'],
    },
    ticketPrice: {
      type: Number,
      required: [true, 'Ticket price is required.'],
      min: [0, 'Ticket price cannot be negative.'],
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required.'],
      default: Date.now,
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required.'],
      validate: {
        validator: function(value) {
          return value > this.startDate;
        },
        message: 'End date must be after the start date.',
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    winnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false, transform: (doc, ret) => { delete ret._id; } },
  }
);

// --- Indexes for Performance ---
raffleSchema.index({ isActive: 1, endDate: 1 }); // Optimizes finding active/expired raffles
raffleSchema.index({ winnerId: 1 }); // Optimizes finding raffles by winner

// --- Static Methods ---
/**
 * Finds all raffles that are currently active and within their date range.
 * @returns {Promise<Raffle[]>} - An array of active raffle documents.
 */
raffleSchema.statics.findActive = function() {
  const now = new Date();
  return this.find({
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  });
};

/**
 * Finds raffles that have finished but have no winner yet.
 * @returns {Promise<Raffle[]>} - An array of raffle documents ready for a draw.
 */
raffleSchema.statics.findFinishedWithoutWinner = function() {
  const now = new Date();
  return this.find({
    isActive: true, // Or a 'finished' status, depends on business logic
    endDate: { $lt: now },
    winnerId: { $exists: false },
  });
};

const RaffleModel = mongoose.model('Raffle', raffleSchema);

module.exports = RaffleModel;