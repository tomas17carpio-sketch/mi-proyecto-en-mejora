/**
 * @fileoverview A pure domain service for performing a raffle draw.
 * Encapsulates the logic for selecting a winner from a pool of available tickets.
 * This class is stateless and contains only business logic.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * A domain service responsible for executing the logic of a raffle draw.
 * It is completely independent of any infrastructure.
 */
class DrawEngine {
  /**
   * Performs a draw by selecting a random winning ticket from the available pool.
   * The selection is cryptographically secure and unpredictable.
   * @param {number[]} availableTickets - An array of available ticket numbers.
   * @throws {Error} If the pool of available tickets is null, empty, or invalid.
   * @returns {number} The selected winning ticket number.
   */
  performDraw(availableTickets) {
    // --- Input Validation ---
    if (!Array.isArray(availableTickets)) {
      throw new Error('DrawEngine: El pool de tickets disponibles debe ser un array.');
    }
    if (availableTickets.length === 0) {
      throw new Error('DrawEngine: No hay tickets disponibles para realizar el sorteo.');
    }

    // --- Business Logic ---
    // Using crypto.randomValues is more secure than Math.random for generating random numbers.
    const randomIndex = crypto.getRandomValues(new Uint32Array(1))[0];
    const selectedIndex = randomIndex % availableTickets.length;
    const winningTicket = availableTickets[selectedIndex];

    console.log(`[DrawEngine] Sorteo realizado. Total disponibles: ${availableTickets.length}, Número ganador: ${winningTicket}`);

    return winningTicket;
  }
}

module.exports = new DrawEngine();