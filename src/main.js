/**
 * Punto de entrada principal del servidor
 * Inicializa todas las dependencias y levanta el servidor
 */

const app = require('./app');
const { connectDatabase } = require('./infrastructure/database/connection');
const { initializeEventListeners } = require('./infrastructure/events/EventDispatcher');
const logger = require('./shared/utils/logger');
const { createServer } = require('http');
const { Server } = require('socket.io');
const config = require('./infrastructure/config/env');

// Inicialización del servidor HTTP y Socket.io
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: config.cors.allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Función de inicio asíncrono
async function startServer() {
  try {
    // Conectar a la base de datos
    await connectDatabase();
    logger.info('Base de datos conectada exitosamente');
    
    // Inicializar listeners de eventos
    await initializeEventListeners();
    logger.info('Sistema de eventos inicializado');
    
    // Iniciar servidor
    const PORT = config.server.port || 3000;
    server.listen(PORT, () => {
      logger.info(`Servidor corriendo en el puerto ${PORT}`);
      logger.info(`Entorno: ${config.environment}`);
    });
    
    // Manejo de errores no capturados
    process.on('uncaughtException', (err) => {
      logger.error('Excepción no capturada:', err);
      process.exit(1);
    });
    
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Rechazo no manejado en:', promise, 'razón:', reason);
      process.exit(1);
    });
    
    // Manejo de cierre graceful
    process.on('SIGTERM', () => {
      logger.info('SIGTERM recibido, cerrando servidor');
      server.close(() => {
        logger.info('Servidor cerrado');
        process.exit(0);
      });
    });
    
  } catch (error) {
    logger.error('Error al iniciar el servidor:', error);
    process.exit(1);
  }
}

// Exportar io para uso en otros módulos
global.io = io;

// Iniciar el servidor
startServer();

module.exports = { server, io };