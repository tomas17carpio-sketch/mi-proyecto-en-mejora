const mongoose = require('mongoose');
const config = require('../index');

/**
 * Establishes a connection to the MongoDB database.
 * Uses the validated configuration from the central config module.
 * @param {object} logger - A logger instance.
 * @returns {Promise<typeof mongoose>}
 */
const connectDB = async (logger) => {
  try {
    const db = await mongoose.connect(config.get('database.uri'), config.get('database.options'));
    logger.info(`MongoDB Connected: ${db.connection.host}`);
    return db;
  } catch (error) {
    logger.error('Database connection failed:', error);
    process.exit(1);
  }
};

module.exports = { connectDB };