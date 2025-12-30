const config = require('../../../config');

/**
 * Centralized Error Handling Middleware.
 * This must be the last middleware in the chain.
 * It catches all errors, formats a consistent response, and logs them.
 *
 * @param {object} logger - A configured logger instance.
 * @returns {function} Express error-handling middleware.
 */
const errorHandlerMiddleware = (logger) => {
  return (err, req, res, next) => {
    // If response has already been sent, delegate to default Express error handler
    if (res.headersSent) {
      return next(err);
    }

    const { id, method, originalUrl } = req;
    const statusCode = err.statusCode || err.status || 500;
    const message = err.message || 'Internal Server Error';

    // Log the full error for debugging purposes
    logger.error({
      requestId: id,
      method,
      url: originalUrl,
      error: {
        name: err.name,
        message: err.message,
        stack: err.stack,
      },
    });

    // Send a clean, user-friendly error response
    res.status(statusCode).json({
      success: false,
      error: {
        message: config.env === 'production' ? message : err.message,
        // Include stack trace only in development for debugging
        ...(config.env !== 'production' && { stack: err.stack }),
      },
      requestId: req.id, // Include request ID for client-side tracking
    });
  };
};

module.exports = errorHandlerMiddleware;