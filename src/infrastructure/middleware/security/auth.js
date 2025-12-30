// ... (otros imports)
const jwt = require('jsonwebtoken');
const config = require('../../../config'); // Asumimos que la ruta a config es correcta
// CORRECCIÓN: Importar los errores desde la carpeta compartida
const { NotFoundError, UnauthorizedError } = require('../../../shared/errors');

/**
 * Authentication Middleware.
 * Verifies a JWT from the `Authorization` header.
 * If valid, it decodes the payload and attaches it to `req.user`.
 *
 * @returns {function} Express middleware.
 */
const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    // Usando los errores estandarizados de shared/errors
    return next(new UnauthorizedError('Access token is missing or invalid.'));
  }

  const token = authHeader.split(' ')[1];

  try {
    const decodedPayload = jwt.verify(token, config.get('auth.jwtSecret'));
    req.user = {
      id: decodedPayload.sub,
      roles: decodedPayload.roles,
    };
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new UnauthorizedError('Token has expired.'));
    }
    if (error.name === 'JsonWebTokenError') {
      return next(new UnauthorizedError('Invalid token.'));
    }
    next(error);
  }
};

module.exports = authMiddleware;