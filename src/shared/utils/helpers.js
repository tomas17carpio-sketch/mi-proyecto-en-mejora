/**
 * Utilidades: Helpers
 * Funciones de ayuda comunes
 */

/**
 * Genera un número aleatorio entre min y max (inclusive)
 * @param {number} min - Valor mínimo
 * @param {number} max - Valor máximo
 * @returns {number} Número aleatorio
 */
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Formatea una fecha en formato legible
 * @param {Date} date - Fecha a formatear
 * @returns {string} Fecha formateada
 */
function formatDate(date) {
  if (!date) return '';
  
  const d = new Date(date);
  return d.toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Formatea un número como moneda
 * @param {number} amount - Cantidad a formatear
 * @param {string} currency - Moneda (por defecto, USD)
 * @returns {string} Cantidad formateada
 */
function formatCurrency(amount, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency
  }).format(amount);
}

/**
 * Genera una cadena aleatoria
 * @param {number} length - Longitud de la cadena
 * @returns {string} Cadena aleatoria
 */
function randomString(length = 10) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return result;
}

/**
 * Verifica si un valor está vacío o es nulo
 * @param {*} value - Valor a verificar
 * @returns {boolean} True si está vacío, false en caso contrario
 */
function isEmpty(value) {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'string' && value.trim() === '') ||
    (Array.isArray(value) && value.length === 0) ||
    (typeof value === 'object' && Object.keys(value).length === 0)
  );
}

/**
 * Elimina propiedades nulas o indefinidas de un objeto
 * @param {Object} obj - Objeto a limpiar
 * @returns {Object} Objeto limpio
 */
function cleanObject(obj) {
  const cleaned = {};
  
  Object.keys(obj).forEach(key => {
    if (obj[key] !== null && obj[key] !== undefined) {
      cleaned[key] = obj[key];
    }
  });
  
  return cleaned;
}

/**
 * Pagina un array de resultados
 * @param {Array} results - Array de resultados
 * @param {number} page - Página actual
 * @param {number} limit - Límite de resultados por página
 * @returns {Object} Resultados paginados
 */
function paginateResults(results, page, limit) {
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  
  return {
    data: results.slice(startIndex, endIndex),
    pagination: {
      page,
      limit,
      total: results.length,
      pages: Math.ceil(results.length / limit)
    }
  };
}

/**
 * Retrasa la ejecución de una función
 * @param {number} ms - Milisegundos a retrasar
 * @returns {Promise} Promesa que se resuelve después del retraso
 */
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = {
  randomInt,
  formatDate,
  formatCurrency,
  randomString,
  isEmpty,
  cleanObject,
  paginateResults,
  delay
};