/**
 * Proveedor de IA: OpenAIProvider
 * Implementación del proveedor de IA usando OpenAI
 */

const { Configuration, OpenAIApi } = require('openai');
const config = require('../../../../infrastructure/config/env.js/environment.js');
const logger = require('../../../../../shared/utils/logger');

class OpenAIProvider {
  constructor() {
    const configuration = new Configuration({
      apiKey: config.ai.openai.apiKey
    });
    
    this.openai = new OpenAIApi(configuration);
  }
  
  /**
   * Procesa una solicitud de chat
   * @param {Object} options - Opciones de la solicitud
   * @returns {Object} Respuesta del chat
   */
  async chat(options) {
    try {
      const { prompt, model = 'gpt-3.5-turbo', context, userId } = options;
      
      // Construir mensajes
      const messages = [];
      
      // Añadir contexto si se proporciona
      if (context && context.length > 0) {
        messages.push(...context);
      }
      
      // Añadir prompt del usuario
      messages.push({ role: 'user', content: prompt });
      
      // Realizar solicitud a la API de OpenAI
      const response = await this.openai.createChatCompletion({
        model,
        messages,
        max_tokens: options.maxTokens || 1000,
        temperature: options.temperature || 0.7
      });
      
      return {
        success: true,
        response: response.data.choices[0].message.content,
        usage: response.data.usage
      };
    } catch (error) {
      logger.error('Error al procesar chat con OpenAI:', error);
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
      const { data, analysisType, options: analysisOptions, userId } = options;
      
      // Construir prompt según el tipo de análisis
      let prompt;
      
      switch (analysisType) {
        case 'sentiment':
          prompt = `Analiza el sentimiento del siguiente texto: "${data}"`;
          break;
        case 'summarize':
          prompt = `Resume el siguiente texto: "${data}"`;
          break;
        case 'extract':
          prompt = `Extrae la información clave del siguiente texto: "${data}"`;
          break;
        default:
          prompt = `Analiza los siguientes datos: ${JSON.stringify(data)}`;
      }
      
      // Realizar solicitud a la API de OpenAI
      const response = await this.openai.createChatCompletion({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: analysisOptions.maxTokens || 1000,
        temperature: analysisOptions.temperature || 0.3
      });
      
      return {
        success: true,
        result: response.data.choices[0].message.content,
        usage: response.data.usage
      };
    } catch (error) {
      logger.error('Error al analizar datos con OpenAI:', error);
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
      const { inputData, predictionType, options: predictionOptions, userId } = options;
      
      // Construir prompt según el tipo de predicción
      let prompt;
      
      switch (predictionType) {
        case 'raffle':
          prompt = `Basado en los siguientes datos de rifas anteriores: ${JSON.stringify(inputData)}, predice el resultado de la próxima rifa`;
          break;
        case 'sales':
          prompt = `Basado en los siguientes datos de ventas: ${JSON.stringify(inputData)}, predice las ventas futuras`;
          break;
        default:
          prompt = `Predice un resultado basado en los siguientes datos: ${JSON.stringify(inputData)}`;
      }
      
      // Realizar solicitud a la API de OpenAI
      const response = await this.openai.createChatCompletion({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: predictionOptions.maxTokens || 1000,
        temperature: predictionOptions.temperature || 0.3
      });
      
      return {
        success: true,
        prediction: response.data.choices[0].message.content,
        usage: response.data.usage
      };
    } catch (error) {
      logger.error('Error al predecir con OpenAI:', error);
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
      const { prompt, contentType, options: generationOptions, userId } = options;
      
      // Construir prompt según el tipo de contenido
      let enhancedPrompt;
      
      switch (contentType) {
        case 'raffle-description':
          enhancedPrompt = `Genera una descripción atractiva para una rifa con el siguiente título: "${prompt}"`;
          break;
        case 'marketing-text':
          enhancedPrompt = `Genera un texto de marketing para promocionar la siguiente rifa: "${prompt}"`;
          break;
        case 'social-media':
          enhancedPrompt = `Genera un post para redes sociales sobre la siguiente rifa: "${prompt}"`;
          break;
        default:
          enhancedPrompt = prompt;
      }
      
      // Realizar solicitud a la API de OpenAI
      const response = await this.openai.createChatCompletion({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: enhancedPrompt }],
        max_tokens: generationOptions.maxTokens || 1000,
        temperature: generationOptions.temperature || 0.7
      });
      
      return {
        success: true,
        content: response.data.choices[0].message.content,
        usage: response.data.usage
      };
    } catch (error) {
      logger.error('Error al generar contenido con OpenAI:', error);
      throw error;
    }
  }
  
  /**
   * Obtiene los modelos disponibles
   * @returns {Array} Modelos disponibles
   */
  async getAvailableModels() {
    return [
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', description: 'Modelo rápido y eficiente para chat' },
      { id: 'gpt-4', name: 'GPT-4', description: 'Modelo más potente para tareas complejas' },
      { id: 'text-davinci-003', name: 'Text Davinci 003', description: 'Modelo potente para generación de texto' }
    ];
  }
}

module.exports = OpenAIProvider;