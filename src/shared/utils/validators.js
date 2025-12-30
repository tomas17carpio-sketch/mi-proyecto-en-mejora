const { PAYMENT_STATUS } = require('./constants');

/**
 * A collection of reusable validation functions.
 */

/**
 * Validates if a string is a valid email address.
 * @param {string} email - The email string to validate.
 * @returns {boolean} True if valid, false otherwise.
 */
const isEmail = (email) => {
  const re = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  return re.test(email);
};

/**
 * Validates if a given value is a valid payment status.
 * @param {string} status - The status to validate.
 * @returns {boolean} True if valid, false otherwise.
 */
const isValidPaymentStatus = (status) => {
  return Object.values(PAYMENT_STATUS).includes(status);
};

module.exports = {
  isEmail,
  isValidPaymentStatus,
};