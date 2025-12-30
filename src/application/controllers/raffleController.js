/**
 * Controlador de rifas
 * Maneja las operaciones CRUD de rifas
 */

const raffleService = require('../services/raffleService');
const logger = require('../../shared/utils/logger');

/**
 * Obtiene todas las rifas
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getAllRaffles = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, search } = req.query;
    
    const raffles = await raffleService.getAllRaffles({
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
 * Obtiene una rifa por su ID
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getRaffleById = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const raffle = await raffleService.getRaffleById(id);
    
    res.json({
      success: true,
      data: raffle
    });
  } catch (error) {
    logger.error('Error al obtener raffle:', error);
    next(error);
  }
};

/**
 * Crea una nueva rifa
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const createRaffle = async (req, res, next) => {
  try {
    const raffleData = {
      ...req.body,
      organizerId: req.user.id
    };
    
    const raffle = await raffleService.createRaffle(raffleData);
    
    res.status(201).json({
      success: true,
      message: 'Rifa creada exitosamente',
      data: raffle
    });
  } catch (error) {
    logger.error('Error al crear raffle:', error);
    next(error);
  }
};

/**
 * Actualiza una rifa existente
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const updateRaffle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const raffle = await raffleService.updateRaffle(id, updateData, req.user.id);
    
    res.json({
      success: true,
      message: 'Rifa actualizada exitosamente',
      data: raffle
    });
  } catch (error) {
    logger.error('Error al actualizar raffle:', error);
    next(error);
  }
};

/**
 * Elimina una rifa
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const deleteRaffle = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    await raffleService.deleteRaffle(id, req.user.id);
    
    res.json({
      success: true,
      message: 'Rifa eliminada exitosamente'
    });
  } catch (error) {
    logger.error('Error al eliminar raffle:', error);
    next(error);
  }
};

/**
 * Realiza el sorteo de una rifa
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const drawRaffle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { winnerCount = 1 } = req.body;
    
    const result = await raffleService.drawRaffle(id, winnerCount, req.user.id);
    
    res.json({
      success: true,
      message: 'Sorteo realizado exitosamente',
      data: result
    });
  } catch (error) {
    logger.error('Error al realizar sorteo:', error);
    next(error);
  }
};

/**
 * Obtiene estadísticas de una rifa
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getRaffleStatistics = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const statistics = await raffleService.getRaffleStatistics(id, req.user.id);
    
    res.json({
      success: true,
      data: statistics
    });
  } catch (error) {
    logger.error('Error al obtener estadísticas de raffle:', error);
    next(error);
  }
};

module.exports = {
  getAllRaffles,
  getRaffleById,
  createRaffle,
  updateRaffle,
  deleteRaffle,
  drawRaffle,
  getRaffleStatistics
};