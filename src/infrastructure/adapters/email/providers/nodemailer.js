const nodemailer = require('nodemailer');

/**
 * Nodemailer provider for the email adapter.
 * Implements the email sending contract using Nodemailer.
 */
class NodemailerProvider {
  constructor(config, logger) {
    this.config = config;
    this.logger = logger;
    this.transporter = nodemailer.createTransporter(this.config);
  }

  /**
   * Sends an email.
   * @param {object} payload - The email payload.
   * @param {string} payload.to - Recipient email address.
   * @param {string} payload.subject - Email subject.
   * @param {string} payload.body - HTML or text body of the email.
   * @returns {Promise<{ success: boolean, messageId: string }>}
   */
  async send({ to, subject, body }) {
    this.logger.info({ provider: 'Nodemailer', to }, 'Attempting to send email');
    try {
      const info = await this.transporter.sendMail({
        from: '"Your App" <no-reply@yourapp.com>',
        to,
        subject,
        html: body,
      });
      this.logger.info({ messageId: info.messageId, provider: 'Nodemailer' }, 'Email sent successfully');
      return { success: true, messageId: info.messageId };
    } catch (error) {
      this.logger.error({ error, provider: 'Nodemailer', to }, 'Failed to send email');
      throw new Error(`Nodemailer Error: ${error.message}`);
    }
  }
}

module.exports = NodemailerProvider;