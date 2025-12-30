/**
 * Controlador de administración
 * Maneja las operaciones administrativas del sistema
 */

const userService = require('../services/userService');
const raffleService = require('../services/raffleService');
const paymentService = require('../services/paymentService');
const logger = require('../../shared/utils/logger');

/**
 * Obtiene todos los usuarios
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, role, status } = req.query;
    
    const users = await userService.getAllUsers({
      page: parseInt(page),
      limit: parseInt(limit),
      search,
      role,
      status
    });
    
    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    logger.error('Error al obtener usuarios:', error);
    next(error);
  }
};

/**
 * Obtiene un usuario por su ID
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const user = await userService.getUserById(id);
    
    res.json({
      success: true,
      data: user
    });
  } catch (error) {
    logger.error('Error al obtener usuario:', error);
    next(error);
  }
};

/**
 * Actualiza un usuario
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const user = await userService.updateUser(id, updateData);
    
    res.json({
      success: true,
      message: 'Usuario actualizado exitosamente',
      data: user
    });
  } catch (error) {
    logger.error('Error al actualizar usuario:', error);
    next(error);
  }
};

/**
 * Elimina un usuario
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    await userService.deleteUser(id);
    
    res.json({
      success: true,
      message: 'Usuario eliminado exitosamente'
    });
  } catch (error) {
    logger.error('Error al eliminar usuario:', error);
    next(error);
  }
};

/**
 * Obtiene todas las rifas (vista de administrador)
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getAllRafflesAdmin = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    
    const raffles = await raffleService.getAllRafflesAdmin({
      page: parseInt(page),
      limit: parseInt(limit),
      status,
      search
    });
    
    res.json({
      success: true,
      data: raffles
    });
  } catch (error) {
    logger.error('Error al obtener rifas:', error);
    next(error);
  }
};

/**
 * Aprueba una rifa
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const approveRaffle = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const raffle = await raffleService.approveRaffle(id);
    
    res.json({
      success: true,
      message: 'Rifa aprobada exitosamente',
      data: raffle
    });
  } catch (error) {
    logger.error('Error al aprobar raffle:', error);
    next(error);
  }
};

/**
 * Rechaza una rifa
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const rejectRaffle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    const raffle = await raffleService.rejectRaffle(id, reason);
    
    res.json({
      success: true,
      message: 'Rifa rechazada exitosamente',
      data: raffle
    });
  } catch (error) {
    logger.error('Error al rechazar raffle:', error);
    next(error);
  }
};

/**
 * Obtiene todos los pagos (vista de administrador)
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getAllPayments = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, paymentMethod } = req.query;
    
    const payments = await paymentService.getAllPayments({
      page: parseInt(page),
      limit: parseInt(limit),
      status,
      paymentMethod
    });
    
    res.json({
      success: true,
      data: payments
    });
  } catch (error) {
    logger.error('Error al obtener pagos:', error);
    next(error);
  }
};

/**
 * Aprueba un pago
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const approvePayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const payment = await paymentService.approvePayment(id);
    
    res.json({
      success: true,
      message: 'Pago aprobado exitosamente',
      data: payment
    });
  } catch (error) {
    logger.error('Error al aprobar pago:', error);
    next(error);
  }
};

/**
 * Rechaza un pago
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const rejectPayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    const payment = await paymentService.rejectPayment(id, reason);
    
    res.json({
      success: true,
      message: 'Pago rechazado exitosamente',
      data: payment
    });
  } catch (error) {
    logger.error('Error al rechazar pago:', error);
    next(error);
  }
};

/**
 * Obtiene estadísticas del sistema
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getSystemStatistics = async (req, res, next) => {
  try {
    const statistics = await userService.getSystemStatistics();
    
    res.json({
      success: true,
      data: statistics
    });
  } catch (error) {
    logger.error('Error al obtener estadísticas del sistema:', error);
    next(error);
  }
};

/**
 * Genera un reporte de usuarios
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const generateUserReport = async (req, res, next) => {
  try {
    const { format = 'json', startDate, endDate } = req.query;
    
    const report = await userService.generateUserReport({
      format,
      startDate,
      endDate
    });
    
    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    logger.error('Error al generar reporte de usuarios:', error);
    next(error);
  }
};

/**
 * Genera un reporte de rifas
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const generateRaffleReport = async (req, res, next) => {
  try {
    const { format = 'json', startDate, endDate } = req.query;
    
    const report = await raffleService.generateRaffleReport({
      format,
      startDate,
      endDate
    });
    
    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    logger.error('Error al generar reporte de rifas:', error);
    next(error);
  }
};

/**
 * Genera un reporte de pagos
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const generatePaymentReport = async (req, res, next) => {
  try {
    const { format = 'json', startDate, endDate } = req.query;
    
    const report = await paymentService.generatePaymentReport({
      format,
      startDate,
      endDate
    });
    
    res.json({
      success: true,
      data: report
    });
  } catch (error) {
    logger.error('Error al generar reporte de pagos:', error);
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getAllRafflesAdmin,
  approveRaffle,
  rejectRaffle,
  getAllPayments,
  approvePayment,
  rejectPayment,
  getSystemStatistics,
  generateUserReport,
  generateRaffleReport,
  generatePaymentReport
};