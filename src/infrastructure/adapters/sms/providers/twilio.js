const twilio = require('twilio');

/**
 * Twilio provider for the SMS adapter.
 */
class TwilioProvider {
  constructor(config, logger) {
    this.client = twilio(config.accountSid, config.authToken);
    this.logger = logger;
    this.fromNumber = config.fromNumber;
  }

  async send({ to, body }) {
    this.logger.info({ provider: 'Twilio', to }, 'Attempting to send SMS');
    try {
      const message = await this.client.messages.create({
        body,
        from: this.fromNumber,
        to,
      });
      this.logger.info({ sid: message.sid, provider: 'Twilio' }, 'SMS sent successfully');
      return { success: true, messageId: message.sid };
    } catch (error) {
      this.logger.error({ error, provider: 'Twilio', to }, 'Failed to send SMS');
      throw new Error(`Twilio SMS Failed: ${error.message}`);
    }
  }
}

module.exports = TwilioProvider;