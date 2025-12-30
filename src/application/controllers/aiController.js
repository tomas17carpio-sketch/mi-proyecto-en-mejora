/**
 * Controlador de IA
 * Maneja las operaciones de inteligencia artificial
 */

const aiService = require('../services/aiService');
const logger = require('../../shared/utils/logger');

/**
 * Procesa una solicitud de chat
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const chat = async (req, res, next) => {
  try {
    const { prompt, model, context } = req.body;
    
    const response = await aiService.chat({
      prompt,
      model,
      context,
      userId: req.user ? req.user.id : null
    });
    
    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    logger.error('Error en chat de IA:', error);
    next(error);
  }
};

/**
 * Analiza datos usando IA
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const analyzeData = async (req, res, next) => {
  try {
    const { data, analysisType, options } = req.body;
    
    const result = await aiService.analyzeData({
      data,
      analysisType,
      options,
      userId: req.user.id
    });
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Error al analizar datos con IA:', error);
    next(error);
  }
};

/**
 * Predice un resultado usando IA
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const predictOutcome = async (req, res, next) => {
  try {
    const { inputData, predictionType, options } = req.body;
    
    const result = await aiService.predictOutcome({
      inputData,
      predictionType,
      options,
      userId: req.user.id
    });
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Error al predecir resultado con IA:', error);
    next(error);
  }
};

/**
 * Genera contenido usando IA
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const generateContent = async (req, res, next) => {
  try {
    const { prompt, contentType, options } = req.body;
    
    const result = await aiService.generateContent({
      prompt,
      contentType,
      options,
      userId: req.user.id
    });
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Error al generar contenido con IA:', error);
    next(error);
  }
};

/**
 * Obtiene los modelos de IA disponibles
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getAvailableModels = async (req, res, next) => {
  try {
    const models = await aiService.getAvailableModels();
    
    res.json({
      success: true,
      data: models
    });
  } catch (error) {
    logger.error('Error al obtener modelos de IA:', error);
    next(error);
  }
};

/**
 * Obtiene estadísticas de uso de IA
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getUsageStatistics = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    
    const statistics = await aiService.getUsageStatistics({
      userId: req.user.id,
      startDate,
      endDate
    });
    
    res.json({
      success: true,
      data: statistics
    });
  } catch (error) {
    logger.error('Error al obtener estadísticas de uso de IA:', error);
    next(error);
  }
};

module.exports = {
  chat,
  analyzeData,
  predictOutcome,
  generateContent,
  getAvailableModels,
  getUsageStatistics
};