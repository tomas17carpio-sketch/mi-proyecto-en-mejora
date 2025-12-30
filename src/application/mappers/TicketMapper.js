/**
 * @fileoverview Mapper for Ticket entities and DTOs.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const BaseMapper = require('./BaseMapper');
// const Ticket = require('../../domain/ticket/Ticket');

class TicketMapper extends BaseMapper {
  // static toDomain(dto) { ... }
  static toResponse(ticket) {
    if (!ticket) return null;
    return {
      id: ticket.id,
      raffleId: ticket.raffleId,
      userId: ticket.userId, // Might be null if not purchased yet
      number: ticket.number,
      status: ticket.status.name,
      purchaseDate: ticket.purchaseDate ? ticket.purchaseDate.toISOString() : null,
    };
  }
  // static toResponseArray(tickets) { return super.mapArray(tickets); }
}

module.exports = TicketMapper;