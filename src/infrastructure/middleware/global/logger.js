const { v4: uuidv4 } = require('uuid');

/**
 * Request Logger Middleware.
 * Assigns a unique ID to each request and logs essential information.
 * This ID is crucial for tracing a request's journey through logs.
 *
 * @param {object} logger - A configured logger instance (e.g., Winston, Pino).
 * @returns {function} Express middleware.
 */
const loggerMiddleware = (logger) => {
  return (req, res, next) => {
    // Assign a unique ID to the request
    req.id = uuidv4();
    const { method, originalUrl, ip, headers } = req;

    // Log request start
    logger.info({
      requestId: req.id,
      method,
      url: originalUrl,
      userAgent: headers['user-agent'],
      ip,
      event: 'request_start',
    });

    // Capture the original `res.end` function to log the response
    const originalEnd = res.end;
    res.end = function (chunk, encoding) {
      // Log request end with status code and response time
      logger.info({
        requestId: req.id,
        statusCode: res.statusCode,
        event: 'request_end',
      });
      // Call the original `res.end` function
      originalEnd.call(this, chunk, encoding);
    };

    next();
  };
};

module.exports = loggerMiddleware;