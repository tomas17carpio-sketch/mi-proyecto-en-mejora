const NodemailerProvider = require('./providers/nodemailer');
const SendGridProvider = require('./providers/sendgrid');
const config = require('../../config'); // Asumiendo una ruta de configuración

/**
 * Email Adapter Factory.
 * Provides a unified interface to send emails, abstracting the underlying provider.
 */
class EmailAdapter {
  constructor(logger) {
    this.logger = logger;
    const providerConfig = config.email;
    this.provider = this._createProvider(providerConfig);
  }

  _createProvider({ provider, ...providerSettings }) {
    switch (provider) {
      case 'nodemailer':
        return new NodemailerProvider(providerSettings.nodemailer, this.logger);
      case 'sendgrid':
        return new SendGridProvider(providerSettings.sendgrid, this.logger);
      default:
        throw new Error(`Unsupported email provider: ${provider}`);
    }
  }

  /**
   * Sends an email using the configured provider.
   * @param {object} payload - The email payload.
   * @returns {Promise<{ success: boolean, messageId: string }>}
   */
  async send(payload) {
    return this.provider.send(payload);
  }
}

module.exports = EmailAdapter;