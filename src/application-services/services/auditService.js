const { logger } = require('../../shared/utils/logger'); // ✅ Ruta corregida

class AuditService {
  static async logAction(userId, action, details) {
    logger.info('AUDIT', { userId, action, details, timestamp: new Date().toISOString() });
  }
}

module.exports = AuditService;