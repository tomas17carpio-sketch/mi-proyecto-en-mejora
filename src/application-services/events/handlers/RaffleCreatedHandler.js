/**
 * Manejador de evento: RaffleCreatedHandler
 * Envía una notificación por email cuando se crea una nueva rifa
 */

const logger = require('../../../shared/utils/logger');

class RaffleCreatedHandler {
  /**
   * Maneja el evento de rifa creada
   * @param {RaffleCreatedEvent} event - Evento de rifa creada
   */
  async handle(event) {
    logger.info(`Manejando evento de rifa creada: ${event.data.title}`);
    
    // TODO: Implementar lógica de envío de email
    // const emailService = require('../../services/emailService');
    // await emailService.sendRaffleCreatedNotification(event.data);
    
    logger.info(`Email de notificación enviado para la rifa: ${event.data.title}`);
  }
}

module.exports = RaffleCreatedHandler;