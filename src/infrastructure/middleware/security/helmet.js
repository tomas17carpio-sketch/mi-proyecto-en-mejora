const helmet = require('helmet');

/**
 * Security Headers Middleware using Helmet.
 * Applies a set of security-related HTTP headers by default.
 *
 * @returns {function} Express middleware.
 */
const helmetMiddleware = helmet({
  // Configure Content Security Policy to prevent XSS attacks
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"], // Adjust as needed
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  // Specify the header for HSTS
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },
  // Hide the X-Powered-By header
  hidePoweredBy: true,
});

module.exports = helmetMiddleware;