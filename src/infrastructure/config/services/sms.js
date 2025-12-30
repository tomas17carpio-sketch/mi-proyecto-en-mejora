/**
 * @fileoverview SMS service configuration.
 * Provides a dedicated module to access all settings related to the SMS service,
 * promoting modularity and clear dependencies.
 */

const config = require('../index');

/**
 * The configuration object for the SMS service.
 * @type {object}
 * @property {string} provider - The name of the SMS provider (e.g., 'twilio', 'plivo').
 */
module.exports = config.get('services.sms');