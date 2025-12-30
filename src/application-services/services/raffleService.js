/**
 * Servicio de aplicación: RaffleService
 * Implementa la lógica de negocio para las rifas
 */

const { Raffle } = require('../domain/Raffle');
const { RaffleRepository } = require('../repositories/raffleRepository');
const { TicketRepository } = require('../repositories/ticketRepository');
const { NotFoundError } = require('../../shared/errors/NotFoundError');
const { ValidationError } = require('../../shared/errors/ValidationError');
const { EventDispatcher } = require('../../infrastructure/events/EventDispatcher');
const logger = require('../../shared/utils/logger');

class RaffleService {
  constructor() {
    this.raffleRepository = new RaffleRepository();
    this.ticketRepository = new TicketRepository();
    this.eventDispatcher = new EventDispatcher();
  }
  
  /**
   * Obtiene todas las rifas
   * @param {Object} options - Opciones de consulta
   * @returns {Object} Lista de rifas y paginación
   */
  async getAllRaffles(options = {}) {
    const { page = 1, limit = 10, status, search } = options;
    
    const filters = {};
    
    if (status) {
      filters.status = status;
    }
    
    if (search) {
      filters.search = search;
    }
    
    const raffles = await this.raffleRepository.findAll(filters, page, limit);
    
    return raffles;
  }
  
  /**
   * Obtiene una rifa por su ID
   * @param {string} id - ID de la rifa
   * @returns {Object} Rifa encontrada
   */
  async getRaffleById(id) {
    const raffle = await this.raffleRepository.findById(id);
    
    if (!raffle) {
      throw new NotFoundError('Rifa no encontrada');
    }
    
    return raffle;
  }
  
  /**
   * Crea una nueva rifa
   * @param {Object} raffleData - Datos de la rifa
   * @returns {Object} Rifa creada
   */
  async createRaffle(raffleData) {
    // Crear entidad de rifa
    const raffle = new Raffle(raffleData);
    
    // Guardar en la base de datos
    const createdRaffle = await this.raffleRepository.create(raffle.toObject());
    
    // Despachar eventos de dominio
    const events = raffle.getDomainEvents();
    await this.eventDispatcher.dispatchAll(events);
    
    // Limpiar eventos
    raffle.clearDomainEvents();
    
    return createdRaffle;
  }
  
  /**
   * Actualiza una rifa existente
   * @param {string} id - ID de la rifa
   * @param {Object} updateData - Datos de actualización
   * @param {string} userId - ID del usuario que realiza la actualización
   * @returns {Object} Rifa actualizada
   */
  async updateRaffle(id, updateData, userId) {
    // Obtener rifa existente
    const existingRaffle = await this.raffleRepository.findById(id);
    
    if (!existingRaffle) {
      throw new NotFoundError('Rifa no encontrada');
    }
    
    // Verificar que el usuario sea el organizador o administrador
    if (existingRaffle.organizerId !== userId) {
      throw new ValidationError('No tienes permisos para actualizar esta rifa');
    }
    
    // Actualizar propiedades permitidas
    const allowedUpdates = ['title', 'description', 'drawDate', 'imageUrl'];
    const updates = {};
    
    Object.keys(updateData).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = updateData[key];
      }
    });
    
    // Actualizar en la base de datos
    const updatedRaffle = await this.raffleRepository.update(id, updates);
    
    return updatedRaffle;
  }
  
  /**
   * Elimina una rifa
   * @param {string} id - ID de la rifa
   * @param {string} userId - ID del usuario que realiza la eliminación
   */
  async deleteRaffle(id, userId) {
    // Obtener rifa existente
    const existingRaffle = await this.raffleRepository.findById(id);
    
    if (!existingRaffle) {
      throw new NotFoundError('Rifa no encontrada');
    }
    
    // Verificar que el usuario sea el organizador o administrador
    if (existingRaffle.organizerId !== userId) {
      throw new ValidationError('No tienes permisos para eliminar esta rifa');
    }
    
    // Verificar que la rifa no tenga tickets vendidos
    const soldTickets = await this.ticketRepository.countByRaffleIdAndStatus(id, 'sold');
    
    if (soldTickets > 0) {
      throw new ValidationError('No se puede eliminar una rifa con tickets vendidos');
    }
    
    // Eliminar de la base de datos
    await this.raffleRepository.delete(id);
  }
  
  /**
   * Realiza el sorteo de una rifa
   * @param {string} id - ID de la rifa
   * @param {number} winnerCount - Número de ganadores
   * @param {string} userId - ID del usuario que realiza el sorteo
   * @returns {Object} Resultado del sorteo
   */
  async drawRaffle(id, winnerCount = 1, userId) {
    // Obtener rifa existente
    const existingRaffle = await this.raffleRepository.findById(id);
    
    if (!existingRaffle) {
      throw new NotFoundError('Rifa no encontrada');
    }
    
    // Verificar que el usuario sea el organizador o administrador
    if (existingRaffle.organizerId !== userId) {
      throw new ValidationError('No tienes permisos para realizar el sorteo de esta rifa');
    }
    
    // Reconstruir entidad de rifa
    const raffle = new Raffle(existingRaffle);
    
    // Realizar sorteo
    const winningTickets = raffle.draw(winnerCount);
    
    // Actualizar en la base de datos
    await this.raffleRepository.update(id, {
      status: raffle.status,
      updatedAt: raffle.updatedAt
    });
    
    // Actualizar tickets ganadores
    await this.ticketRepository.markAsWinners(winningTickets);
    
    // Despachar eventos de dominio
    const events = raffle.getDomainEvents();
    await this.eventDispatcher.dispatchAll(events);
    
    // Limpiar eventos
    raffle.clearDomainEvents();
    
    return {
      raffleId: raffle.id,
      winningTickets
    };
  }
  
  /**
   * Obtiene estadísticas de una rifa
   * @param {string} id - ID de la rifa
   * @param {string} userId - ID del usuario que solicita las estadísticas
   * @returns {Object} Estadísticas de la rifa
   */
  async getRaffleStatistics(id, userId) {
    // Obtener rifa existente
    const existingRaffle = await this.raffleRepository.findById(id);
    
    if (!existingRaffle) {
      throw new NotFoundError('Rifa no encontrada');
    }
    
    // Verificar que el usuario sea el organizador o administrador
    if (existingRaffle.organizerId !== userId) {
      throw new ValidationError('No tienes permisos para ver las estadísticas de esta rifa');
    }
    
    // Obtener estadísticas de tickets
    const ticketStats = await this.ticketRepository.getStatisticsByRaffleId(id);
    
    // Calcular ingresos
    const revenue = ticketStats.sold * existingRaffle.ticketPrice;
    
    return {
      raffleId: id,
      totalTickets: existingRaffle.totalTickets,
      availableTickets: existingRaffle.availableTickets,
      soldTickets: ticketStats.sold,
      reservedTickets: ticketStats.reserved,
      revenue,
      status: existingRaffle.status,
      drawDate: existingRaffle.drawDate
    };
  }
  
  /**
   * Obtiene todas las rifas (vista de administrador)
   * @param {Object} options - Opciones de consulta
   * @returns {Object} Lista de rifas y paginación
   */
  async getAllRafflesAdmin(options = {}) {
    const { page = 1, limit = 10, status, search } = options;
    
    const filters = {};
    
    if (status) {
      filters.status = status;
    }
    
    if (search) {
      filters.search = search;
    }
    
    const raffles = await this.raffleRepository.findAll(filters, page, limit);
    
    return raffles;
  }
  
  /**
   * Aprueba una rifa
   * @param {string} id - ID de la rifa
   * @returns {Object} Rifa actualizada
   */
  async approveRaffle(id) {
    // Obtener rifa existente
    const existingRaffle = await this.raffleRepository.findById(id);
    
    if (!existingRaffle) {
      throw new NotFoundError('Rifa no encontrada');
    }
    
    // Reconstruir entidad de rifa
    const raffle = new Raffle(existingRaffle);
    
    // Activar rifa
    raffle.activate();
    
    // Actualizar en la base de datos
    const updatedRaffle = await this.raffleRepository.update(id, {
      status: raffle.status,
      updatedAt: raffle.updatedAt
    });
    
    return updatedRaffle;
  }
  
  /**
   * Rechaza una rifa
   * @param {string} id - ID de la rifa
   * @param {string} reason - Motivo del rechazo
   * @returns {Object} Rifa actualizada
   */
  async rejectRaffle(id, reason) {
    // Obtener rifa existente
    const existingRaffle = await this.raffleRepository.findById(id);
    
    if (!existingRaffle) {
      throw new NotFoundError('Rifa no encontrada');
    }
    
    // Reconstruir entidad de raffle
    const raffle = new Raffle(existingRaffle);
    
    // Cancelar rifa
    raffle.cancel();
    
    // Actualizar en la base de datos
    const updatedRaffle = await this.raffleRepository.update(id, {
      status: raffle.status,
      rejectionReason: reason,
      updatedAt: raffle.updatedAt
    });
    
    return updatedRaffle;
  }
  
  /**
   * Genera un reporte de rifas
   * @param {Object} options - Opciones del reporte
   * @returns {Object} Reporte generado
   */
  async generateRaffleReport(options = {}) {
    const { format = 'json', startDate, endDate } = options;
    
    // Obtener rifas en el rango de fechas
    const raffles = await this.raffleRepository.findByDateRange(startDate, endDate);
    
    // Generar reporte según el formato
    switch (format) {
      case 'json':
        return raffles;
      case 'csv':
        // Lógica para generar CSV
        return this.generateCSVReport(raffles);
      default:
        throw new ValidationError('Formato de reporte no soportado');
    }
  }
  
  /**
   * Genera un reporte CSV
   * @param {Array} data - Datos del reporte
   * @returns {string} Reporte en formato CSV
   * @private
   */
  generateCSVReport(data) {
    // Implementación simplificada
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(item => Object.values(item).join(','));
    
    return [headers, ...rows].join('\n');
  }
}

module.exports = { RaffleService };