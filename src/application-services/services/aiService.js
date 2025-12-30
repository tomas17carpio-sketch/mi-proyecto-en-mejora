/**
 * Servicio de aplicación: AIService
 * Implementa la lógica de negocio para la inteligencia artificial
 */

const { AIAdapter } = require('../../infrastructure/adapters/ai/aiAdapter');
const { NotFoundError } = require('../../shared/errors/NotFoundError');
const { ValidationError } = require('../../shared/errors/ValidationError');
const logger = require('../../shared/utils/logger');

class AIService {
  constructor() {
    this.aiAdapter = new AIAdapter();
  }
  
  /**
   * Procesa una solicitud de chat
   * @param {Object} params - Parámetros de la solicitud
   * @returns {Object} Respuesta del chat
   */
  async chat(params) {
    const { prompt, model = 'gpt-3.5-turbo', context, userId } = params;
    
    // Validar parámetros
    if (!prompt || prompt.trim().length === 0) {
      throw new ValidationError('El prompt es requerido');
    }
    
    // Procesar solicitud con el adaptador de IA
    const response = await this.aiAdapter.chat({
      prompt,
      model,
      context,
      userId
    });
    
    // Registrar uso
    await this.logUsage(userId, 'chat', model, prompt.length);
    
    return response;
  }
  
  /**
   * Analiza datos usando IA
   * @param {Object} params - Parámetros del análisis
   * @returns {Object} Resultado del análisis
   */
  async analyzeData(params) {
    const { data, analysisType, options, userId } = params;
    
    // Validar parámetros
    if (!data) {
      throw new ValidationError('Los datos son requeridos');
    }
    
    if (!analysisType) {
      throw new ValidationError('El tipo de análisis es requerido');
    }
    
    // Procesar solicitud con el adaptador de IA
    const result = await this.aiAdapter.analyze({
      data,
      analysisType,
      options,
      userId
    });
    
    // Registrar uso
    await this.logUsage(userId, 'analyze', analysisType, JSON.stringify(data).length);
    
    return result;
  }
  
  /**
   * Predice un resultado usando IA
   * @param {Object} params - Parámetros de la predicción
   * @returns {Object} Resultado de la predicción
   */
  async predictOutcome(params) {
    const { inputData, predictionType, options, userId } = params;
    
    // Validar parámetros
    if (!inputData) {
      throw new ValidationError('Los datos de entrada son requeridos');
    }
    
    if (!predictionType) {
      throw new ValidationError('El tipo de predicción es requerido');
    }
    
    // Procesar solicitud con el adaptador de IA
    const result = await this.aiAdapter.predict({
      inputData,
      predictionType,
      options,
      userId
    });
    
    // Registrar uso
    await this.logUsage(userId, 'predict', predictionType, JSON.stringify(inputData).length);
    
    return result;
  }
  
  /**
   * Genera contenido usando IA
   * @param {Object} params - Parámetros de generación
   * @returns {Object} Contenido generado
   */
  async generateContent(params) {
    const { prompt, contentType, options, userId } = params;
    
    // Validar parámetros
    if (!prompt || prompt.trim().length === 0) {
      throw new ValidationError('El prompt es requerido');
    }
    
    if (!contentType) {
      throw new ValidationError('El tipo de contenido es requerido');
    }
    
    // Procesar solicitud con el adaptador de IA
    const result = await this.aiAdapter.generate({
      prompt,
      contentType,
      options,
      userId
    });
    
    // Registrar uso
    await this.logUsage(userId, 'generate', contentType, prompt.length);
    
    return result;
  }
  
  /**
   * Obtiene los modelos de IA disponibles
   * @returns {Array} Modelos disponibles
   */
  async getAvailableModels() {
    return await this.aiAdapter.getAvailableModels();
  }
  
  /**
   * Obtiene estadísticas de uso de IA
   * @param {Object} params - Parámetros de consulta
   * @returns {Object} Estadísticas de uso
   */
  async getUsageStatistics(params) {
    const { userId, startDate, endDate } = params;
    
    // En una implementación real, se consultaría una base de datos
    // Por ahora, devolvemos datos simulados
    return {
      totalRequests: 100,
      requestsByType: {
        chat: 60,
        analyze: 20,
        predict: 15,
        generate: 5
      },
      requestsByModel: {
        'gpt-3.5-turbo': 80,
        'gpt-4': 20
      },
      totalTokens: 50000,
      averageTokensPerRequest: 500
    };
  }
  
  /**
   * Registra el uso de la IA
   * @param {string} userId - ID del usuario
   * @param {string} operation - Operación realizada
   * @param {string} model - Modelo utilizado
   * @param {number} inputLength - Longitud de la entrada
   * @private
   */
  async logUsage(userId, operation, model, inputLength) {
    // En una implementación real, se guardaría en una base de datos
    logger.info(`Uso de IA registrado`, {
      userId,
      operation,
      model,
      inputLength,
      timestamp: new Date()
    });
  }
}

module.exports = { AIService };