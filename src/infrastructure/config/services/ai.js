/**
 * @fileoverview AI service configuration.
 * Isolates the configuration for the AI service, making it easy to manage
 * and swap AI providers without affecting other parts of the application.
 */

const config = require('../index');

/**
 * The configuration object for the AI service.
 * @type {object}
 * @property {string} provider - The name of the AI provider (e.g., 'openai').
 */
module.exports = config.get('services.ai');