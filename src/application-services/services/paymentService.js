/**
 * Servicio de aplicación: PaymentService
 * Implementa la lógica de negocio para los pagos
 */

const { Payment } = require('../domain/Payment');
const { PaymentRepository } = require('../repositories/paymentRepository');
const { RaffleRepository } = require('../repositories/raffleRepository');
const { TicketRepository } = require('../repositories/ticketRepository');
const { NotFoundError } = require('../../shared/errors/NotFoundError');
const { ValidationError } = require('../../shared/errors/ValidationError');
const { EventDispatcher } = require('../../infrastructure/events/EventDispatcher');
const logger = require('../../shared/utils/logger');
const { v4: uuidv4 } = require('uuid');

class PaymentService {
  constructor() {
    this.paymentRepository = new PaymentRepository();
    this.raffleRepository = new RaffleRepository();
    this.ticketRepository = new TicketRepository();
    this.eventDispatcher = new EventDispatcher();
  }
  
  /**
   * Procesa un pago
   * @param {string} raffleId - ID de la rifa
   * @param {Array} ticketNumbers - Números de tickets
   * @param {number} amount - Monto del pago
   * @param {string} paymentMethod - Método de pago
   * @param {string} userId - ID del usuario
   * @returns {Object} Pago procesado
   */
  async processPayment(raffleId, ticketNumbers, amount, paymentMethod, userId) {
    // Verificar que la rifa exista
    const raffle = await this.raffleRepository.findById(raffleId);
    
    if (!raffle) {
      throw new NotFoundError('Rifa no encontrada');
    }
    
    // Verificar que los tickets existan y estén reservados por el usuario
    const tickets = [];
    
    for (const ticketNumber of ticketNumbers) {
      const ticket = await this.ticketRepository.findByRaffleIdAndNumber(raffleId, ticketNumber);
      
      if (!ticket) {
        throw new NotFoundError(`Ticket ${ticketNumber} no encontrado`);
      }
      
      if (ticket.userId !== userId) {
        throw new ValidationError(`El ticket ${ticketNumber} no está reservado por este usuario`);
      }
      
      if (ticket.status !== 'reserved') {
        throw new ValidationError(`El ticket ${ticketNumber} no está reservado`);
      }
      
      tickets.push(ticket);
    }
    
    // Verificar el monto
    const expectedAmount = ticketNumbers.length * raffle.ticketPrice;
    
    if (amount !== expectedAmount) {
      throw new ValidationError(`El monto del pago es incorrecto. Se esperaba ${expectedAmount}`);
    }
    
    // Crear entidad de pago
    const payment = new Payment({
      userId,
      raffleId,
      ticketNumbers,
      amount,
      paymentMethod
    });
    
    // Procesar pago según el método
    let paymentResult;
    
    switch (paymentMethod) {
      case 'stripe':
        paymentResult = await this.processStripePayment(payment);
        break;
      case 'paypal':
        paymentResult = await this.processPaypalPayment(payment);
        break;
      default:
        throw new ValidationError('Método de pago no soportado');
    }
    
    // Guardar en la base de datos
    const createdPayment = await this.paymentRepository.create(payment.toObject());
    
    // Confirmar compra de tickets
    for (const ticket of tickets) {
      await this.ticketRepository.update(ticket.id, {
        status: 'sold',
        purchasedAt: new Date()
      });
    }
    
    // Despachar eventos de dominio
    const events = payment.getDomainEvents();
    await this.eventDispatcher.dispatchAll(events);
    
    // Limpiar eventos
    payment.clearDomainEvents();
    
    return {
      payment: createdPayment,
      paymentResult
    };
  }
  
  /**
   * Obtiene los pagos de un usuario
   * @param {string} userId - ID del usuario
   * @param {Object} options - Opciones de consulta
   * @returns {Object} Lista de pagos y paginación
   */
  async getUserPayments(userId, options = {}) {
    const { page = 1, limit = 10, status } = options;
    
    const filters = { userId };
    
    if (status) {
      filters.status = status;
    }
    
    const payments = await this.paymentRepository.findAll(filters, page, limit);
    
    return payments;
  }
  
  /**
   * Obtiene un pago por su ID
   * @param {string} paymentId - ID del pago
   * @param {string} userId - ID del usuario
   * @returns {Object} Pago encontrado
   */
  async getPaymentById(paymentId, userId) {
    const payment = await this.paymentRepository.findById(paymentId);
    
    if (!payment) {
      throw new NotFoundError('Pago no encontrado');
    }
    
    // Verificar que el pago pertenezca al usuario o sea administrador
    if (payment.userId !== userId) {
      throw new ValidationError('No tienes permisos para ver este pago');
    }
    
    return payment;
  }
  
  /**
   * Reembolsa un pago
   * @param {string} paymentId - ID del pago
   * @param {string} reason - Motivo del reembolso
   * @param {string} userId - ID del usuario
   * @returns {Object} Pago reembolsado
   */
  async refundPayment(paymentId, reason, userId) {
    // Obtener pago
    const payment = await this.paymentRepository.findById(paymentId);
    
    if (!payment) {
      throw new NotFoundError('Pago no encontrado');
    }
    
    // Verificar que el pago esté completado
    if (payment.status !== 'completed') {
      throw new ValidationError('Solo se pueden reembolsar pagos completados');
    }
    
    // Procesar reembolso según el método
    let refundResult;
    
    switch (payment.paymentMethod) {
      case 'stripe':
        refundResult = await this.refundStripePayment(payment);
        break;
      case 'paypal':
        refundResult = await this.refundPaypalPayment(payment);
        break;
      default:
        throw new ValidationError('Método de pago no soportado');
    }
    
    // Actualizar estado del pago
    const updatedPayment = await this.paymentRepository.update(paymentId, {
      status: 'refunded',
      refundedAmount: payment.amount,
      refundedAt: new Date(),
      refundReason: reason
    });
    
    // Liberar tickets
    for (const ticketNumber of payment.ticketNumbers) {
      const ticket = await this.ticketRepository.findByRaffleIdAndNumber(
        payment.raffleId,
        ticketNumber
      );
      
      if (ticket) {
        await this.ticketRepository.update(ticket.id, {
          status: 'available',
          userId: null
        });
      }
    }
    
    return {
      payment: updatedPayment,
      refundResult
    };
  }
  
  /**
   * Obtiene todos los pagos (vista de administrador)
   * @param {Object} options - Opciones de consulta
   * @returns {Object} Lista de pagos y paginación
   */
  async getAllPayments(options = {}) {
    const { page = 1, limit = 10, status, paymentMethod } = options;
    
    const filters = {};
    
    if (status) {
      filters.status = status;
    }
    
    if (paymentMethod) {
      filters.paymentMethod = paymentMethod;
    }
    
    const payments = await this.paymentRepository.findAll(filters, page, limit);
    
    return payments;
  }
  
  /**
   * Aprueba un pago
   * @param {string} paymentId - ID del pago
   * @returns {Object} Pago aprobado
   */
  async approvePayment(paymentId) {
    // Obtener pago
    const payment = await this.paymentRepository.findById(paymentId);
    
    if (!payment) {
      throw new NotFoundError('Pago no encontrado');
    }
    
    // Verificar que el pago esté procesado
    if (payment.status !== 'processed') {
      throw new ValidationError('Solo se pueden aprobar pagos procesados');
    }
    
    // Actualizar estado del pago
    const updatedPayment = await this.paymentRepository.update(paymentId, {
      status: 'completed'
    });
    
    return updatedPayment;
  }
  
  /**
   * Rechaza un pago
   * @param {string} paymentId - ID del pago
   * @param {string} reason - Motivo del rechazo
   * @returns {Object} Pago rechazado
   */
  async rejectPayment(paymentId, reason) {
    // Obtener pago
    const payment = await this.paymentRepository.findById(paymentId);
    
    if (!payment) {
      throw new NotFoundError('Pago no encontrado');
    }
    
    // Verificar que el pago no esté completado o reembolsado
    if (payment.status === 'completed' || payment.status === 'refunded') {
      throw new ValidationError('No se pueden rechazar pagos completados o reembolsados');
    }
    
    // Actualizar estado del pago
    const updatedPayment = await this.paymentRepository.update(paymentId, {
      status: 'rejected',
      rejectionReason: reason
    });
    
    // Liberar tickets
    for (const ticketNumber of payment.ticketNumbers) {
      const ticket = await this.ticketRepository.findByRaffleIdAndNumber(
        payment.raffleId,
        ticketNumber
      );
      
      if (ticket) {
        await this.ticketRepository.update(ticket.id, {
          status: 'available',
          userId: null
        });
      }
    }
    
    return updatedPayment;
  }
  
  /**
   * Maneja webhook de Stripe
   * @param {Object} payload - Payload del webhook
   * @param {string} signature - Firma del webhook
   */
  async handleStripeWebhook(payload, signature) {
    // Implementación simplificada
    logger.info('Webhook de Stripe recibido', { payload, signature });
    
    // En una implementación real, se verificaría la firma y se procesaría el evento
  }
  
  /**
   * Maneja webhook de PayPal
   * @param {Object} payload - Payload del webhook
   * @param {Object} headers - Headers del webhook
   */
  async handlePaypalWebhook(payload, headers) {
    // Implementación simplificada
    logger.info('Webhook de PayPal recibido', { payload, headers });
    
    // En una implementación real, se verificaría la autenticidad y se procesaría el evento
  }
  
  /**
   * Genera un reporte de pagos
   * @param {Object} options - Opciones del reporte
   * @returns {Object} Reporte generado
   */
  async generatePaymentReport(options = {}) {
    const { format = 'json', startDate, endDate } = options;
    
    // Obtener pagos en el rango de fechas
    const payments = await this.paymentRepository.findByDateRange(startDate, endDate);
    
    // Generar reporte según el formato
    switch (format) {
      case 'json':
        return payments;
      case 'csv':
        // Lógica para generar CSV
        return this.generateCSVReport(payments);
      default:
        throw new ValidationError('Formato de reporte no soportado');
    }
  }
  
  /**
   * Procesa un pago con Stripe
   * @param {Payment} payment - Entidad de pago
   * @returns {Object} Resultado del pago
   * @private
   */
  async processStripePayment(payment) {
    // Implementación simplificada
    const transactionId = uuidv4();
    
    // Actualizar estado del pago
    await this.paymentRepository.update(payment.id, {
      status: 'processed',
      transactionId,
      processedAt: new Date()
    });
    
    return {
      transactionId,
      status: 'processed'
    };
  }
  
  /**
   * Procesa un pago con PayPal
   * @param {Payment} payment - Entidad de pago
   * @returns {Object} Resultado del pago
   * @private
   */
  async processPaypalPayment(payment) {
    // Implementación simplificada
    const transactionId = uuidv4();
    
    // Actualizar estado del pago
    await this.paymentRepository.update(payment.id, {
      status: 'processed',
      transactionId,
      processedAt: new Date()
    });
    
    return {
      transactionId,
      status: 'processed'
    };
  }
  
  /**
   * Reembolsa un pago con Stripe
   * @param {Payment} payment - Entidad de pago
   * @returns {Object} Resultado del reembolso
   * @private
   */
  async refundStripePayment(payment) {
    // Implementación simplificada
    const refundId = uuidv4();
    
    return {
      refundId,
      amount: payment.amount,
      status: 'succeeded'
    };
  }
  
  /**
   * Reembolsa un pago con PayPal
   * @param {Payment} payment - Entidad de pago
   * @returns {Object} Resultado del reembolso
   * @private
   */
  async refundPaypalPayment(payment) {
    // Implementación simplificada
    const refundId = uuidv4();
    
    return {
      refundId,
      amount: payment.amount,
      status: 'succeeded'
    };
  }
  
  /**
   * Genera un reporte CSV
   * @param {Array} data - Datos del reporte
   * @returns {string} Reporte en formato CSV
   * @private
   */
  generateCSVReport(data) {
    // Implementación simplificada
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(item => Object.values(item).join(','));
    
    return [headers, ...rows].join('\n');
  }
}

module.exports = { PaymentService };