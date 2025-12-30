const cors = require('cors');
const config = require('../../../config');

/**
 * CORS Middleware Factory.
 * Creates a CORS middleware configured based on the application's environment.
 * In production, it will be strict. In development, it will be permissive.
 *
 * @returns {function} Express CORS middleware.
 */
const corsMiddleware = () => {
  const corsOptions = {
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) return callback(null, true);

      if (config.cors.allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true, // Allow cookies to be sent across domains
    optionsSuccessStatus: 200, // Some legacy browsers choke on 204
  };

  return cors(corsOptions);
};

module.exports = corsMiddleware;