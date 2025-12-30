/**
 * Servicio de aplicación: EventDispatcher
 * Gestiona el envío de eventos de dominio a sus manejadores
 */

const logger = require('../../shared/utils/logger');

// Importar manejadores de eventos
const TicketPurchaseHandler = require('./handlers/TicketPurchaseHandler');
const RaffleCreatedHandler = require('./handlers/RaffleCreatedHandler');
const PaymentProcessedHandler = require('./handlers/PaymentProcessedHandler');

class EventDispatcher {
  constructor() {
    this.handlers = new Map();
    this._initializeHandlers();
  }
  
  /**
   * Inicializa los manejadores de eventos
   * @private
   */
  _initializeHandlers() {
    // Manejadores para TicketPurchaseEvent
    this.register('ticket.purchased', new TicketPurchaseHandler());
    
    // Manejadores para RaffleCreatedEvent
    this.register('raffle.created', new RaffleCreatedHandler());
    
    // Manejadores para PaymentProcessedEvent
    this.register('payment.processed', new PaymentProcessedHandler());
  }
  
  /**
   * Registra un manejador para un tipo de evento
   * @param {string} eventType - Tipo de evento
   * @param {Object} handler - Manejador del evento
   */
  register(eventType, handler) {
    if (!eventType) {
      throw new Error('El tipo de evento es requerido');
    }
    
    if (!handler) {
      throw new Error('El manejador es requerido');
    }
    
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, []);
    }
    
    this.handlers.get(eventType).push(handler);
  }
  
  /**
   * Despacha un evento a sus manejadores
   * @param {DomainEvent} event - Evento a despachar
   */
  async dispatch(event) {
    if (!event) {
      throw new Error('El evento es requerido');
    }
    
    const eventType = event.eventType;
    
    if (!this.handlers.has(eventType)) {
      logger.warn(`No hay manejadores registrados para el evento: ${eventType}`);
      return;
    }
    
    const handlers = this.handlers.get(eventType);
    
    try {
      // Ejecutar todos los manejadores en paralelo
      await Promise.all(
        handlers.map(async (handler) => {
          try {
            await handler.handle(event);
          } catch (error) {
            logger.error(`Error en el manejador para el evento ${eventType}:`, error);
            // No lanzar el error para no afectar a otros manejadores
          }
        })
      );
      
      logger.info(`Evento ${eventType} despachado exitosamente a ${handlers.length} manejadores`);
    } catch (error) {
      logger.error(`Error al despachar el evento ${eventType}:`, error);
      throw error;
    }
  }
  
  /**
   * Despacha múltiples eventos
   * @param {Array} events - Array de eventos a despachar
   */
  async dispatchAll(events) {
    if (!events || events.length === 0) {
      return;
    }
    
    try {
      // Despachar todos los eventos en paralelo
      await Promise.all(
        events.map(event => this.dispatch(event))
      );
    } catch (error) {
      logger.error('Error al despachar eventos:', error);
      throw error;
    }
  }
}

// Instancia singleton
let instance = null;

/**
 * Obtiene la instancia singleton del EventDispatcher
 * @returns {EventDispatcher} Instancia del EventDispatcher
 */
function getInstance() {
  if (!instance) {
    instance = new EventDispatcher();
  }
  
  return instance;
}

/**
 * Inicializa los listeners de eventos
 * @returns {Promise<void>}
 */
async function initializeEventListeners() {
  try {
    const dispatcher = getInstance();
    logger.info('Listeners de eventos inicializados');
  } catch (error) {
    logger.error('Error al inicializar listeners de eventos:', error);
    throw error;
  }
}

module.exports = {
  EventDispatcher,
  getInstance,
  initializeEventListeners
};