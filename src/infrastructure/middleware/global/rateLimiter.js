const rateLimit = require('express-rate-limit');
const config = require('../../../config');

/**
 * Generic Rate Limiter Factory.
 * Creates a rate limiter with configurable options.
 *
 * @param {object} options - Configuration overrides for the rate limiter.
 * @returns {function} Express rate-limiting middleware.
 */
const createRateLimiter = (options = {}) => {
  return rateLimit({
    windowMs: config.rateLimit.windowMs, // Default: 15 minutes
    max: config.rateLimit.max, // Default: limit each IP to 100 requests per windowMs
    message: {
      error: 'Too many requests from this IP, please try again later.',
    },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
    ...options, // Allow overriding defaults
  });
};

// Pre-configured limiters for different use cases
module.exports = {
  // General limiter for most API endpoints
  general: createRateLimiter(),
  // A stricter limiter for sensitive operations like login or payments
  strict: createRateLimiter({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts
    message: { error: 'Too many attempts, please try again later.' },
  }),
  // A factory to create custom limiters on the fly
  create: createRateLimiter,
};