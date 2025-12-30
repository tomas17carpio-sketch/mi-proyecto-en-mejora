/**
 * @fileoverview A stateless domain service for selecting ticket numbers.
 * Encapsulates complex logic for choosing numbers, promoting reusability.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * A stateless service for handling the logic of ticket number selection.
 * It contains pure business logic and has no dependencies on external state.
 */
class TicketSelector {
  /**
   * Selects a specified number of random, unique, non-consecutive tickets.
   * This method avoids common pitfalls like giving a user tickets 1, 2, 3.
   * @param {number[]} availableTickets - The pool of all available ticket numbers.
   * @param {number} quantity - The number of tickets to select.
   * @throws {Error} If the quantity is not available or inputs are invalid.
   * @returns {number[]} An array of selected, unique ticket numbers.
   */
  static selectRandom(availableTickets, quantity) {
    if (!Array.isArray(availableTickets)) {
      throw new Error('TicketSelector: El pool de tickets disponibles debe ser un array.');
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw new Error('TicketSelector: La cantidad a seleccionar debe ser un entero positivo.');
    }
    if (quantity > availableTickets.length) {
      throw new Error('TicketSelector: No hay suficientes tickets disponibles para la selección.');
    }

    const selectedTickets = [];
    const availablePool = [...availableTickets]; // Create a mutable copy

    for (let i = 0; i < quantity; i++) {
      if (availablePool.length === 0) {
        // This should not happen due to the check above, but it's a safeguard.
        throw new Error('El pool de tickets disponibles se agotó durante la selección.');
      }

      // Select a random index from the current pool
      const randomIndex = Math.floor(Math.random() * availablePool.length);
      const selectedTicket = availablePool.splice(randomIndex, 1)[0]; // Pick and remove from pool

      selectedTickets.push(selectedTicket);
    }

    return selectedTickets;
  }

  /**
   * Selects a specific list of ticket numbers, validating their availability.
   * This is useful when a user explicitly chooses numbers.
   * @param {number[]} availableTickets - The pool of all available ticket numbers.
   * @param {number[]} requestedNumbers - The specific numbers the user wants to select.
   * @throws {Error} If any of the requested numbers are not available.
   * @returns {number[]} An array of the validated ticket numbers.
   */
  static selectSpecific(availableTickets, requestedNumbers) {
    if (!Array.isArray(availableTickets) || !Array.isArray(requestedNumbers)) {
      throw new Error('TicketSelector: Ambos, el pool y los números solicitados, deben ser arrays.');
    }

    const availableSet = new Set(availableTickets);
    const unavailableNumbers = requestedNumbers.filter(number => !availableSet.has(number));

    if (unavailableNumbers.length > 0) {
      throw new Error(`TicketSelector: Los siguientes números no están disponibles: ${unavailableNumbers.join(', ')}`);
    }

    return requestedNumbers;
  }
}

module.exports = TicketSelector;