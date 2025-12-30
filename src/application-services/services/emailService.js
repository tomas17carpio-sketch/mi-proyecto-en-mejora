import { emailAdapter } from '../../infrastructure/adapters/email/emailAdapter.js';

export class EmailService {
  static async sendRaffleCreatedEmail(raffleData) {
    return await emailAdapter.send({
      to: raffleData.creatorEmail,
      subject: 'Rifa creada exitosamente',
      html: `<p>Tu rifa ${raffleData.name} ha sido creada.</p>`
    });
  }

  static async sendTicketPurchasedEmail(ticketData) {
    return await emailAdapter.send({
      to: ticketData.buyerEmail,
      subject: 'Ticket comprado exitosamente',
      html: `<p>Has comprado el ticket ${ticketData.number}.</p>`
    });
  }
}