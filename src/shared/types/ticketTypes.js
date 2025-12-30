/**
 * Tipos de datos para tickets
 */

/**
 * Estados de un ticket
 */
const TicketStatus = {
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  SOLD: 'sold'
};

/**
 * Tipos de tickets
 */
const TicketType = {
  STANDARD: 'standard',
  PREMIUM: 'premium',
  VIP: 'vip'
};

module.exports = {
  TicketStatus,
  TicketType
};