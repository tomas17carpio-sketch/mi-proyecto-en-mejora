const Stripe = require('stripe');

/**
 * Stripe provider for the payment adapter.
 * Implements the payment processing contract using Stripe.
 */
class StripeProvider {
  constructor(config, logger) {
    this.stripe = new Stripe(config.secretKey);
    this.logger = logger;
  }

  /**
   * Creates a payment charge.
   * @param {object} payload - The payment payload.
   * @param {number} payload.amount - Amount in the smallest currency unit (e.g., cents).
   * @param {string} payload.currency - Currency code (e.g., 'usd').
   * @param {string} payload.source - Payment source (e.g., token).
   * @param {string} payload.description - Charge description.
   * @returns {Promise<{ success: boolean, chargeId: string, status: string }>}
   */
  async createCharge({ amount, currency, source, description }) {
    this.logger.info({ provider: 'Stripe', amount, currency }, 'Attempting to create charge');
    try {
      const charge = await this.stripe.charges.create({
        amount,
        currency,
        source,
        description,
      });
      this.logger.info({ chargeId: charge.id, provider: 'Stripe' }, 'Charge created successfully');
      return { success: true, chargeId: charge.id, status: charge.status };
    } catch (error) {
      this.logger.error({ error, provider: 'Stripe' }, 'Failed to create charge');
      throw new Error(`Stripe Payment Failed: ${error.message}`);
    }
  }
}

module.exports = StripeProvider;