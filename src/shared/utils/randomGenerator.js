const crypto = require('crypto');

/**
 * Cryptographically secure random string and number generator.
 */

/**
 * Generates a cryptographically secure random string of a given length.
 * @param {number} length - The desired length of the string.
 * @returns {string} The random string.
 */
const generateSecureRandomString = (length = 32) => {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Generates a random integer between a given min and max (inclusive).
 * @param {number} min - The minimum value.
 * @param {number} max - The maximum value.
 * @returns {number} The random integer.
 */
const generateRandomInteger = (min, max) => {
  return crypto.randomInt(min, max + 1);
};

module.exports = {
  generateSecureRandomString,
  generateRandomInteger,
};