const sgMail = require('@sendgrid/mail');

/**
 * SendGrid provider for the email adapter.
 * Implements the email sending contract using SendGrid.
 */
class SendGridProvider {
  constructor(config, logger) {
    sgMail.setApiKey(config.apiKey);
    this.logger = logger;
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
    this.logger.info({ provider: 'SendGrid', to }, 'Attempting to send email');
    try {
      const [response] = await sgMail.send({
        to,
        from: 'no-reply@yourapp.com',
        subject,
        html: body,
      });
      const messageId = response.headers['x-message-id'];
      this.logger.info({ messageId, provider: 'SendGrid' }, 'Email sent successfully');
      return { success: true, messageId };
    } catch (error) {
      this.logger.error({ error, provider: 'SendGrid', to }, 'Failed to send email');
      throw new Error(`SendGrid Error: ${error.message}`);
    }
  }
}

module.exports = SendGridProvider;