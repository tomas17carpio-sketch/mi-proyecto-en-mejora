/**
 * Adaptador: AIAdapter
 * Interfaz unificada para interactuar con diferentes proveedores de IA
 */

const config = require('../../config/env');
const logger = require('../../../shared/utils/logger');

class AIAdapter {
  constructor() {
    this.provider = this._initializeProvider();
  }
  
  /**
   * Inicializa el proveedor de IA según la configuración
   * @returns {Object} Proveedor de IA
   * @private
   */
  _initializeProvider() {
    const providerName = config.ai.provider;
    
    switch (providerName) {
      case 'openai':
        const OpenAIProvider = require('./providers/openai');
        return new OpenAIProvider();
      default:
        throw new Error(`Proveedor de IA no soportado: ${providerName}`);
    }
  }
  
  /**
   * Procesa una solicitud de chat
   * @param {Object} options - Opciones de la solicitud
   * @returns {Object} Respuesta del chat
   */
  async chat(options) {
    try {
      const result = await this.provider.chat(options);
      
      logger.info('Solicitud de chat procesada exitosamente', {
        userId: options.userId,
        model: options.model
      });
      
      return result;
    } catch (error) {
      logger.error('Error al procesar solicitud de chat:', error);
      throw error;
    }
  }
  
  /**
   * Analiza datos
   * @param {Object} options - Opciones del análisis
   * @returns {Object} Resultado del análisis
   */
  async analyze(options) {
    try {
      const result = await this.provider.analyze(options);
      
      logger.info('Análisis de datos procesado exitosamente', {
        userId: options.userId,
        analysisType: options.analysisType
      });
      
      return result;
    } catch (error) {
      logger.error('Error al analizar datos:', error);
      throw error;
    }
  }
  
  /**
   * Predice un resultado
   * @param {Object} options - Opciones de la predicción
   * @returns {Object} Resultado de la predicción
   */
  async predict(options) {
    try {
      const result = await this.provider.predict(options);
      
      logger.info('Predicción procesada exitosamente', {
        userId: options.userId,
        predictionType: options.predictionType
      });
      
      return result;
    } catch (error) {
      logger.error('Error al procesar predicción:', error);
      throw error;
    }
  }
  
  /**
   * Genera contenido
   * @param {Object} options - Opciones de generación
   * @returns {Object} Contenido generado
   */
  async generate(options) {
    try {
      const result = await this.provider.generate(options);
      
      logger.info('Contenido generado exitosamente', {
        userId: options.userId,
        contentType: options.contentType
      });
      
      return result;
    } catch (error) {
      logger.error('Error al generar contenido:', error);
      throw error;
    }
  }
  
  /**
   * Obtiene los modelos disponibles
   * @returns {Array} Modelos disponibles
   */
  async getAvailableModels() {
    try {
      const models = await this.provider.getAvailableModels();
      
      logger.info('Modelos disponibles obtenidos exitosamente');
      
      return models;
    } catch (error) {
      logger.error('Error al obtener modelos disponibles:', error);
      throw error;
    }
  }
}

module.exports = AIAdapter;