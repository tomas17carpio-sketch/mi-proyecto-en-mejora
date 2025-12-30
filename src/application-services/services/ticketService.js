/**
 * Servicio de aplicación: TicketService
 * Implementa la lógica de negocio para los tickets
 */

const { Ticket } = require('../domain/Ticket');
const { TicketRepository } = require('../repositories/ticketRepository');
const { RaffleRepository } = require('../repositories/raffleRepository');
const { NotFoundError } = require('../../shared/errors/NotFoundError');
const { ValidationError } = require('../../shared/errors/ValidationError');
const { EventDispatcher } = require('../../infrastructure/events/EventDispatcher');
const logger = require('../../shared/utils/logger');
const { v4: uuidv4 } = require('uuid');

class TicketService {
  constructor() {
    this.ticketRepository = new TicketRepository();
    this.raffleRepository = new RaffleRepository();
    this.eventDispatcher = new EventDispatcher();
  }
  
  /**
   * Obtiene los tickets de un usuario
   * @param {string} userId - ID del usuario
   * @returns {Array} Tickets del usuario
   */
  async getUserTickets(userId) {
    const tickets = await this.ticketRepository.findByUserId(userId);
    
    return tickets;
  }
  
  /**
   * Obtiene los tickets de una rifa
   * @param {string} raffleId - ID de la rifa
   * @param {Object} options - Opciones de consulta
   * @returns {Object} Lista de tickets y paginación
   */
  async getRaffleTickets(raffleId, options = {}) {
    const { page = 1, limit = 10, status } = options;
    
    const filters = { raffleId };
    
    if (status) {
      filters.status = status;
    }
    
    const tickets = await this.ticketRepository.findAll(filters, page, limit);
    
    return tickets;
  }
  
  /**
   * Compra tickets
   * @param {string} raffleId - ID de la rifa
   * @param {Array} ticketNumbers - Números de tickets
   * @param {string} paymentMethod - Método de pago
   * @param {string} userId - ID del usuario
   * @returns {Object} Resultado de la compra
   */
  async purchaseTickets(raffleId, ticketNumbers, paymentMethod, userId) {
    // Verificar que la rifa exista y esté activa
    const raffle = await this.raffleRepository.findById(raffleId);
    
    if (!raffle) {
      throw new NotFoundError('Rifa no encontrada');
    }
    
    if (raffle.status !== 'active') {
      throw new ValidationError('La rifa no está activa');
    }
    
    // Verificar que los tickets estén disponibles
    const availableTickets = await this.ticketRepository.findByRaffleIdAndStatus(
      raffleId,
      'available'
    );
    
    const availableTicketNumbers = availableTickets.map(t => t.ticketNumber);
    const unavailableTickets = ticketNumbers.filter(
      number => !availableTicketNumbers.includes(number)
    );
    
    if (unavailableTickets.length > 0) {
      throw new ValidationError(`Los siguientes tickets no están disponibles: ${unavailableTickets.join(', ')}`);
    }
    
    // Reservar tickets
    const reservationId = uuidv4();
    const reservedTickets = [];
    
    for (const ticketNumber of ticketNumbers) {
      const ticket = await this.ticketRepository.findByRaffleIdAndNumber(raffleId, ticketNumber);
      
      if (!ticket) {
        throw new NotFoundError(`Ticket ${ticketNumber} no encontrado`);
      }
      
      // Crear entidad de ticket
      const ticketEntity = new Ticket({
        raffleId: ticket.raffleId,
        ticketNumber: ticket.ticketNumber,
        userId: userId,
        status: 'reserved'
      });
      
      // Actualizar en la base de datos
      await this.ticketRepository.update(ticket.id, {
        userId: userId,
        status: 'reserved',
        reservationId: reservationId,
        reservedAt: new Date()
      });
      
      reservedTickets.push({
        id: ticket.id,
        ticketNumber: ticket.ticketNumber
      });
    }
    
    // Crear registro de pago
    const paymentData = {
      userId,
      raffleId,
      ticketNumbers,
      amount: ticketNumbers.length * raffle.ticketPrice,
      paymentMethod,
      reservationId
    };
    
    // Esto se delegaría al servicio de pagos
    const paymentResult = await this.createPayment(paymentData);
    
    return {
      reservationId,
      tickets: reservedTickets,
      payment: paymentResult
    };
  }
  
  /**
   * Reserva tickets
   * @param {string} raffleId - ID de la rifa
   * @param {number} ticketCount - Cantidad de tickets a reservar
   * @param {string} userId - ID del usuario
   * @returns {Object} Resultado de la reserva
   */
  async reserveTickets(raffleId, ticketCount, userId) {
    // Verificar que la rifa exista y esté activa
    const raffle = await this.raffleRepository.findById(raffleId);
    
    if (!raffle) {
      throw new NotFoundError('Rifa no encontrada');
    }
    
    if (raffle.status !== 'active') {
      throw new ValidationError('La rifa no está activa');
    }
    
    // Verificar que haya suficientes tickets disponibles
    const availableCount = await this.ticketRepository.countByRaffleIdAndStatus(
      raffleId,
      'available'
    );
    
    if (availableCount < ticketCount) {
      throw new ValidationError(`Solo hay ${availableCount} tickets disponibles`);
    }
    
    // Obtener tickets disponibles
    const availableTickets = await this.ticketRepository.findByRaffleIdAndStatus(
      raffleId,
      'available',
      ticketCount
    );
    
    // Reservar tickets
    const reservationId = uuidv4();
    const reservedTickets = [];
    
    for (const ticket of availableTickets) {
      // Actualizar en la base de datos
      await this.ticketRepository.update(ticket.id, {
        userId: userId,
        status: 'reserved',
        reservationId: reservationId,
        reservedAt: new Date()
      });
      
      reservedTickets.push({
        id: ticket.id,
        ticketNumber: ticket.ticketNumber
      });
    }
    
    return {
      reservationId,
      tickets: reservedTickets,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000) // 15 minutos
    };
  }
  
  /**
   * Cancela una reserva de tickets
   * @param {string} reservationId - ID de la reserva
   * @param {string} userId - ID del usuario
   */
  async cancelReservation(reservationId, userId) {
    // Obtener tickets reservados
    const reservedTickets = await this.ticketRepository.findByReservationId(reservationId);
    
    if (reservedTickets.length === 0) {
      throw new NotFoundError('Reserva no encontrada');
    }
    
    // Verificar que la reserva pertenezca al usuario
    if (reservedTickets[0].userId !== userId) {
      throw new ValidationError('No tienes permisos para cancelar esta reserva');
    }
    
    // Verificar que los tickets estén reservados
    const nonReservedTickets = reservedTickets.filter(t => t.status !== 'reserved');
    
    if (nonReservedTickets.length > 0) {
      throw new ValidationError('Algunos tickets de esta reserva ya no están en estado reservado');
    }
    
    // Liberar tickets
    for (const ticket of reservedTickets) {
      await this.ticketRepository.update(ticket.id, {
        userId: null,
        status: 'available',
        reservationId: null,
        reservedAt: null
      });
    }
  }
  
  /**
   * Verifica si un ticket es ganador
   * @param {number} ticketNumber - Número del ticket
   * @returns {Object} Información del ticket
   */
  async verifyTicket(ticketNumber) {
    // Buscar ticket por número
    const ticket = await this.ticketRepository.findByNumber(ticketNumber);
    
    if (!ticket) {
      throw new NotFoundError('Ticket no encontrado');
    }
    
    // Obtener información de la rifa
    const raffle = await this.raffleRepository.findById(ticket.raffleId);
    
    if (!raffle) {
      throw new NotFoundError('Rifa no encontrada');
    }
    
    // Devolver información del ticket (sin datos sensibles)
    return {
      ticketNumber: ticket.ticketNumber,
      raffleTitle: raffle.title,
      raffleStatus: raffle.status,
      ticketStatus: ticket.status,
      isWinner: ticket.isWinner || false
    };
  }
  
  /**
   * Crea un registro de pago (simplificado)
   * @param {Object} paymentData - Datos del pago
   * @returns {Object} Pago creado
   * @private
   */
  async createPayment(paymentData) {
    // Esto se delegaría al servicio de pagos
    // Por ahora, devolvemos un objeto simulado
    return {
      id: uuidv4(),
      status: 'pending',
      amount: paymentData.amount,
      paymentMethod: paymentData.paymentMethod
    };
  }
}

module.exports = { TicketService };