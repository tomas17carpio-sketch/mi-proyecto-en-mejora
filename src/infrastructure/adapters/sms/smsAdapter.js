const TwilioProvider = require('./providers/twilio');
const config = require('../../config');

class SmsAdapter {
  constructor(logger) {
    this.logger = logger;
    const providerConfig = config.sms;
    this.provider = this._createProvider(providerConfig);
  }

  _createProvider({ provider, ...providerSettings }) {
    switch (provider) {
      case 'twilio':
        return new TwilioProvider(providerSettings.twilio, this.logger);
      default:
        throw new Error(`Unsupported SMS provider: ${provider}`);
    }
  }

  async send(payload) {
    return this.provider.send(payload);
  }
}

module.exports = SmsAdapter;