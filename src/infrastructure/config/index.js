const config = require('config');
const Joi = require('joi');
const configSchema = require('./validation/schema');

// Load environment variables from .env file
require('dotenv').config();

/**
 * Validates the loaded configuration against the predefined schema.
 * Throws an error if the configuration is invalid, preventing the app from starting.
 */
function validateConfig() {
  const { error } = configSchema.validate(config.util.toObject());
  if (error) {
    console.error('❌ Configuration validation error:', error.message);
    // Log detailed error for debugging
    console.error(error.details);
    process.exit(1); // Exit with a failure code
  }
  console.log('✅ Configuration validated successfully.');
}

// Perform validation immediately when the module is loaded
validateConfig();

// Export the validated configuration object.
// This becomes the single source of truth for the application.
module.exports = config;