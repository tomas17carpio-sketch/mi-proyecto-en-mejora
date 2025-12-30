const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const SALT_ROUNDS = 10;

/**
 * @typedef {object} User
 * @property {string} name - The full name of the user.
 * @property {string} email - The user's unique email address.
 * @property {string} password - The user's hashed password. Never returned in queries.
 * @property {boolean} [isActive=true] - Flag to indicate if the user account is active.
 * @property {Date} createdAt - Timestamp of creation.
 * @property {Date} updatedAt - Timestamp of last update.
 */

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required.'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email is required.'],
      unique: true,
      lowercase: true, // Normalizes email to lowercase
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please fill a valid email address.',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required.'],
      minlength: [8, 'Password must be at least 8 characters long.'],
      select: false, // By default, don't include the password in queries
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    // Automatically adds `createdAt` and `updatedAt` fields
    timestamps: true,
    // When converting to JSON, remove __v and transform _id to id
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: function (doc, ret) {
        delete ret._id;
      },
    },
  }
);

// --- Indexes for Performance ---
userSchema.index({ email: 1 }); // Optimizes lookups by email

// --- Pre-save Middleware for Password Hashing ---
userSchema.pre('save', async function (next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(SALT_ROUNDS);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// --- Instance Methods ---
/**
 * Compares a candidate password with the user's stored hashed password.
 * @param {string} candidatePassword - The plain text password to check.
 * @returns {Promise<boolean>} - True if the password matches, false otherwise.
 */
userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password) {
    // This can happen if the user was fetched without the password field
    throw new Error('Password not available for comparison.');
  }
  return bcrypt.compare(candidatePassword, this.password);
};

// --- Static Methods ---
/**
 * Finds a user by their email address.
 * @param {string} email - The email address to search for.
 * @returns {Promise<User|null>} - The user document or null if not found.
 */
userSchema.statics.findByEmail = function (email) {
  return this.findOne({ email: email.toLowerCase() }).select('+password'); // Explicitly select password for comparison
};

/**
 * Finds a user by their ID and ensures they are active.
 * @param {string} id - The user's ID.
 * @returns {Promise<User|null>} - The active user document or null.
 */
userSchema.statics.findActiveById = function (id) {
  return this.findOne({ _id: id, isActive: true });
};

const UserModel = mongoose.model('User', userSchema);

module.exports = UserModel;