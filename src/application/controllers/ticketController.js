/**
 * Controlador de tickets
 * Maneja las operaciones de compra y gestión de tickets
 */

const ticketService = require('../services/ticketService');
const logger = require('../../shared/utils/logger');

/**
 * Obtiene los tickets de un usuario
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getUserTickets = async (req, res, next) => {
  try {
    const { userId } = req.params;
    
    // Verificar que el usuario solicite sus propios tickets o sea administrador
    if (userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para ver estos tickets'
      });
    }
    
    const tickets = await ticketService.getUserTickets(userId);
    
    res.json({
      success: true,
      data: tickets
    });
  } catch (error) {
    logger.error('Error al obtener tickets del usuario:', error);
    next(error);
  }
};

/**
 * Obtiene los tickets de una rifa
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getRaffleTickets = async (req, res, next) => {
  try {
    const { raffleId } = req.params;
    const { page = 1, limit = 10, status } = req.query;
    
    const tickets = await ticketService.getRaffleTickets(raffleId, {
      page: parseInt(page),
      limit: parseInt(limit),
      status
    });
    
    res.json({
      success: true,
      data: tickets
    });
  } catch (error) {
    logger.error('Error al obtener tickets de raffle:', error);
    next(error);
  }
};

/**
 * Compra tickets
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const purchaseTickets = async (req, res, next) => {
  try {
    const { raffleId, ticketNumbers, paymentMethod } = req.body;
    
    const result = await ticketService.purchaseTickets(
      raffleId,
      ticketNumbers,
      paymentMethod,
      req.user.id
    );
    
    res.status(201).json({
      success: true,
      message: 'Tickets comprados exitosamente',
      data: result
    });
  } catch (error) {
    logger.error('Error al comprar tickets:', error);
    next(error);
  }
};

/**
 * Reserva tickets
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const reserveTickets = async (req, res, next) => {
  try {
    const { raffleId, ticketCount } = req.body;
    
    const result = await ticketService.reserveTickets(
      raffleId,
      ticketCount,
      req.user.id
    );
    
    res.status(201).json({
      success: true,
      message: 'Tickets reservados exitosamente',
      data: result
    });
  } catch (error) {
    logger.error('Error al reservar tickets:', error);
    next(error);
  }
};

/**
 * Cancela una reserva de tickets
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const cancelReservation = async (req, res, next) => {
  try {
    const { reservationId } = req.params;
    
    await ticketService.cancelReservation(reservationId, req.user.id);
    
    res.json({
      success: true,
      message: 'Reserva cancelada exitosamente'
    });
  } catch (error) {
    logger.error('Error al cancelar reserva:', error);
    next(error);
  }
};

/**
 * Verifica si un ticket es ganador
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const verifyTicket = async (req, res, next) => {
  try {
    const { ticketNumber } = req.params;
    
    const result = await ticketService.verifyTicket(ticketNumber);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Error al verificar ticket:', error);
    next(error);
  }
};

module.exports = {
  getUserTickets,
  getRaffleTickets,
  purchaseTickets,
  reserveTickets,
  cancelReservation,
  verifyTicket
};