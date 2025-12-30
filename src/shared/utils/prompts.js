/**
 * Utilidades: Prompts
 * Plantillas de prompts para la IA
 */

/**
 * Genera un prompt para analizar el sentimiento de un texto
 * @param {string} text - Texto a analizar
 * @returns {string} Prompt generado
 */
function generateSentimentAnalysisPrompt(text) {
  return `Analiza el sentimiento del siguiente texto y clasifícalo como positivo, negativo o neutro. También proporciona una puntuación de confianza del 0 al 100.

Texto: "${text}"

Responde en formato JSON:
{
  "sentiment": "positivo|negativo|neutro",
  "confidence": 0-100,
  "explanation": "Breve explicación del análisis"
}`;
}

/**
 * Genera un prompt para resumir un texto
 * @param {string} text - Texto a resumir
 * @param {number} maxLength - Longitud máxima del resumen
 * @returns {string} Prompt generado
 */
function generateSummarizationPrompt(text, maxLength = 200) {
  return `Resume el siguiente texto en no más de ${maxLength} palabras, manteniendo los puntos más importantes:

Texto: "${text}"

Resumen:`;
}

/**
 * Genera un prompt para generar una descripción de rifa
 * @param {string} title - Título de la rifa
 * @param {string} details - Detalles adicionales
 * @returns {string} Prompt generado
 */
function generateRaffleDescriptionPrompt(title, details = '') {
  return `Genera una descripción atractiva y persuasiva para una rifa con el siguiente título: "${title}".

 ${details ? `Detalles adicionales: ${details}` : ''}

La descripción debe ser:
- Atractiva y emocionante
- Clara y concisa
- Persuasiva para animar a la gente a comprar tickets
- Entre 100 y 200 palabras

Descripción:`;
}

/**
 * Genera un prompt para generar texto de marketing
 * @param {string} product - Producto a promocionar
 * @param {string} target - Público objetivo
 * @returns {string} Prompt generado
 */
function generateMarketingTextPrompt(product, target) {
  return `Genera un texto de marketing para promocionar el siguiente producto: "${product}".

El público objetivo es: "${target}".

El texto debe ser:
- Persuasivo y convincente
- Adaptado al público objetivo
- Enfocado en los beneficios
- Entre 50 y 100 palabras

Texto de marketing:`;
}

/**
 * Genera un prompt para generar un post para redes sociales
 * @param {string} content - Contenido del post
 * @param {string} platform - Plataforma (Facebook, Twitter, Instagram, etc.)
 * @returns {string} Prompt generado
 */
function generateSocialMediaPostPrompt(content, platform) {
  let platformInstructions = '';
  
  switch (platform) {
    case 'Twitter':
      platformInstructions = 'El post debe tener un máximo de 280 caracteres y puede incluir hashtags.';
      break;
    case 'Facebook':
      platformInstructions = 'El post debe ser conversacional y puede incluir emojis y hashtags.';
      break;
    case 'Instagram':
      platformInstructions = 'El post debe ser visualmente atractivo y puede incluir emojis y hashtags.';
      break;
    default:
      platformInstructions = 'El post debe ser adecuado para redes sociales y puede incluir hashtags.';
  }
  
  return `Genera un post para ${platform} sobre el siguiente contenido: "${content}".

 ${platformInstructions}

Post:`;
}

/**
 * Genera un prompt para predecir el resultado de una rifa
 * @param {Object} raffleData - Datos de la rifa
 * @param {Object} historicalData - Datos históricos
 * @returns {string} Prompt generado
 */
function generateRafflePredictionPrompt(raffleData, historicalData) {
  return `Basado en los siguientes datos de rifas anteriores, predice el resultado de la próxima rifa:

Datos históricos: ${JSON.stringify(historicalData)}

Datos de la nueva rifa: ${JSON.stringify(raffleData)}

Analiza los datos históricos y las características de la nueva rifa para predecir:
1. El número total de tickets que se venderán
2. El ingreso total estimado
3. La probabilidad de que la rifa se complete exitosamente

Responde en formato JSON:
{
  "predictedTicketsSold": número,
  "predictedRevenue": número,
  "successProbability": 0-100,
  "explanation": "Breve explicación de la predicción"
}`;
}

module.exports = {
  generateSentimentAnalysisPrompt,
  generateSummarizationPrompt,
  generateRaffleDescriptionPrompt,
  generateMarketingTextPrompt,
  generateSocialMediaPostPrompt,
  generateRafflePredictionPrompt
};