const winston = require('winston');
const config = require('../../infrastructure/config/env');

// Define el formato de los logs
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.json(),
  winston.format.prettyPrint()
);

// Crea el logger
const logger = winston.createLogger({
  level: config.logging.level, // Usa el nivel del archivo .env (info, warn, error, debug)
  format: logFormat,
  defaultMeta: { service: 'rifas-backend' },
  transports: [
    // - Escribe todos los logs con nivel 'error' y below en 'error.log'
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    // - Escribe todos los logs en 'combined.log'
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

// Si no estamos en producción, también muestra los logs en la consola
if (config.environment !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    )
  }));
}

module.exports = logger;