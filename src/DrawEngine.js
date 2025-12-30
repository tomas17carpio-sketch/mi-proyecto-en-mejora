/**
 * Domain Service: DrawEngine
 * Implementa la lógica para realizar sorteos de manera justa y aleatoria
 */

const crypto = require('crypto');

class DrawEngine {
  /**
   * Selecciona ganadores de manera aleatoria y justa
   * @param {Array} tickets - Array de tickets vendidos
   * @param {number} winnerCount - Número de ganadores a seleccionar
   * @returns {Array} IDs de los tickets ganadores
   */
  selectWinners(tickets, winnerCount) {
    if (!tickets || tickets.length === 0) {
      throw new Error('No hay tickets para realizar el sorteo');
    }
    
    if (winnerCount <= 0) {
      throw new Error('El número de ganadores debe ser mayor a cero');
    }
    
    if (winnerCount > tickets.length) {
      throw new Error('No se pueden seleccionar más ganadores que tickets disponibles');
    }
    
    // Algoritmo de Fisher-Yates modificado para selección aleatoria sin reemplazo
    const shuffledTickets = [...tickets];
    const winners = [];
    
    // Semilla aleatoria criptográficamente segura
    const randomBytes = crypto.randomBytes(shuffledTickets.length);
    
    for (let i = shuffledTickets.length - 1; i > 0 && winners.length < winnerCount; i--) {
      // Usar el byte aleatorio correspondiente para determinar el índice
      const randomIndex = randomBytes[i] % (i + 1);
      
      // Intercambiar elementos
      [shuffledTickets[i], shuffledTickets[randomIndex]] = [shuffledTickets[randomIndex], shuffledTickets[i]];
      
      // Añadir el elemento actual a los ganadores
      winners.push(shuffledTickets[i]);
    }
    
    // Si necesitamos más ganadores (cuando winnerCount === 1 y el bucle no se ejecuta)
    if (winners.length < winnerCount) {
      const remainingIndex = randomBytes[0] % shuffledTickets.length;
      winners.push(shuffledTickets[remainingIndex]);
    }
    
    return winners;
  }
  
  /**
   * Verifica la integridad del sorteo usando una prueba de chi-cuadrado
   * @param {Array} tickets - Array de tickets
   * @param {number} iterations - Número de iteraciones para la prueba
   * @returns {Object} Resultado de la prueba
   */
  verifyRandomness(tickets, iterations = 1000) {
    if (!tickets || tickets.length === 0) {
      throw new Error('No hay tickets para verificar');
    }
    
    const ticketCounts = {};
    const expectedFrequency = iterations / tickets.length;
    
    // Inicializar contador
    tickets.forEach(ticket => {
      ticketCounts[ticket.id || ticket] = 0;
    });
    
    // Realizar sorteos múltiples
    for (let i = 0; i < iterations; i++) {
      const winners = this.selectWinners(tickets, 1);
      const winnerId = winners[0].id || winners[0];
      ticketCounts[winnerId]++;
    }
    
    // Calcular estadística chi-cuadrado
    let chiSquare = 0;
    Object.values(ticketCounts).forEach(count => {
      const difference = count - expectedFrequency;
      chiSquare += (difference * difference) / expectedFrequency;
    });
    
    // Grados de libertad = n - 1
    const degreesOfFreedom = tickets.length - 1;
    
    // Valor p aproximado (simplificado)
    let pValue = 1;
    if (chiSquare > degreesOfFreedom) {
      // Esta es una aproximación muy simplificada
      pValue = Math.exp(-0.5 * (chiSquare - degreesOfFreedom));
    }
    
    return {
      chiSquare,
      degreesOfFreedom,
      pValue,
      isRandom: pValue > 0.05, // Umbral común de significancia
      distribution: ticketCounts
    };
  }
}

module.exports = { DrawEngine };