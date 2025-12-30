/**
 * Controlador de pagos
 * Maneja las operaciones de pago y procesamiento
 */

const paymentService = require('../services/paymentService');
const logger = require('../../shared/utils/logger');

/**
 * Procesa un pago
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const processPayment = async (req, res, next) => {
  try {
    const { raffleId, ticketNumbers, amount, paymentMethod } = req.body;
    
    const result = await paymentService.processPayment(
      raffleId,
      ticketNumbers,
      amount,
      paymentMethod,
      req.user.id
    );
    
    res.status(201).json({
      success: true,
      message: 'Pago procesado exitosamente',
      data: result
    });
  } catch (error) {
    logger.error('Error al procesar pago:', error);
    next(error);
  }
};

/**
 * Obtiene los pagos de un usuario
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getUserPayments = async (req, res, next) => {
  try {
    const { userId } = req.params;
    
    // Verificar que el usuario solicite sus propios pagos o sea administrador
    if (userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para ver estos pagos'
      });
    }
    
    const { page = 1, limit = 10, status } = req.query;
    
    const payments = await paymentService.getUserPayments(userId, {
      page: parseInt(page),
      limit: parseInt(limit),
      status
    });
    
    res.json({
      success: true,
      data: payments
    });
  } catch (error) {
    logger.error('Error al obtener pagos del usuario:', error);
    next(error);
  }
};

/**
 * Obtiene un pago por su ID
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const getPaymentById = async (req, res, next) => {
  try {
    const { paymentId } = req.params;
    
    const payment = await paymentService.getPaymentById(paymentId, req.user.id);
    
    res.json({
      success: true,
      data: payment
    });
  } catch (error) {
    logger.error('Error al obtener pago:', error);
    next(error);
  }
};

/**
 * Reembolsa un pago
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const refundPayment = async (req, res, next) => {
  try {
    const { paymentId } = req.params;
    const { reason } = req.body;
    
    const result = await paymentService.refundPayment(paymentId, reason, req.user.id);
    
    res.json({
      success: true,
      message: 'Reembolso procesado exitosamente',
      data: result
    });
  } catch (error) {
    logger.error('Error al procesar reembolso:', error);
    next(error);
  }
};

/**
 * Webhook de Stripe
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const stripeWebhook = async (req, res, next) => {
  try {
    const sig = req.headers['stripe-signature'];
    
    await paymentService.handleStripeWebhook(req.body, sig);
    
    res.json({ received: true });
  } catch (error) {
    logger.error('Error en webhook de Stripe:', error);
    next(error);
  }
};

/**
 * Webhook de PayPal
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const paypalWebhook = async (req, res, next) => {
  try {
    await paymentService.handlePaypalWebhook(req.body, req.headers);
    
    res.json({ received: true });
  } catch (error) {
    logger.error('Error en webhook de PayPal:', error);
    next(error);
  }
};

module.exports = {
  processPayment,
  getUserPayments,
  getPaymentById,
  refundPayment,
  stripeWebhook,
  paypalWebhook
};