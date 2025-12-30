const StripeProvider = require('./providers/stripe');
// const PaypalProvider = require('./providers/paypal');
const config = require('../../config');

class PaymentAdapter {
  constructor(logger) {
    this.logger = logger;
    const providerConfig = config.payment;
    this.provider = this._createProvider(providerConfig);
  }

  _createProvider({ provider, ...providerSettings }) {
    switch (provider) {
      case 'stripe':
        return new StripeProvider(providerSettings.stripe, this.logger);
      // case 'paypal':
      //   return new PaypalProvider(providerSettings.paypal, this.logger);
      default:
        throw new Error(`Unsupported payment provider: ${provider}`);
    }
  }

  async createCharge(payload) {
    return this.provider.createCharge(payload);
  }
}

module.exports = PaymentAdapter;