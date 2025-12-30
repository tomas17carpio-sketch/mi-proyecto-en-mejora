/**
 * Tipos de datos para rifas
 */

/**
 * Estados de una rifa
 */
const RaffleStatus = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

/**
 * Tipos de rifas
 */
const RaffleType = {
  STANDARD: 'standard',
  PREMIUM: 'premium',
  CHARITY: 'charity'
};

/**
 * Métodos de sorteo
 */
const DrawMethod = {
  RANDOM: 'random',
  WEIGHTED: 'weighted',
  SEQUENTIAL: 'sequential'
};

module.exports = {
  RaffleStatus,
  RaffleType,
  DrawMethod
};