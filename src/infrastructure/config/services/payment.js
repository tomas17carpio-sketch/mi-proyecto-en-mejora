/**
 * @fileoverview Payment service configuration.
 * Exports the configuration block for the payment service, ensuring a clean
 * and decoupled way for payment-related components to access their settings.
 */

const config = require('../index');

/**
 * The configuration object for the payment service.
 * @type {object}
 * @property {string} provider - The name of the payment provider (e.g., 'stripe', 'paypal').
 */
module.exports = config.get('services.payment');