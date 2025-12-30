const Joi = require('joi');

const configSchema = Joi.object({
  server: Joi.object({
    port: Joi.number().port().required(),
    host: Joi.string().ip().required(),
  }).required(),

  database: Joi.object({
    uri: Joi.string().uri().required(),
    options: Joi.object({
      maxPoolSize: Joi.number().integer().min(1),
      serverSelectionTimeoutMS: Joi.number().integer().min(0),
    }),
  }).required(),

  auth: Joi.object({
    jwtSecret: Joi.string().min(32).required(),
    jwtExpiration: Joi.string().required(),
  }).required(),

  cors: Joi.object({
    allowedOrigins: Joi.array().items(Joi.string()).min(1).required(),
  }).required(),

  rateLimit: Joi.object({
    windowMs: Joi.number().integer().min(0).required(),
    max: Joi.number().integer().min(1).required(),
  }).required(),

  services: Joi.object({
    email: Joi.object({
      provider: Joi.string().valid('nodemailer', 'sendgrid').required(),
    }).required(),
    payment: Joi.object({
      provider: Joi.string().valid('stripe', 'paypal').required(),
    }).required(),
    sms: Joi.object({
      provider: Joi.string().valid('twilio', 'plivo').required(),
    }).required(),
    ai: Joi.object({
      provider: Joi.string().valid('openai').required(),
    }).required(),
  }).required(),
});

module.exports = configSchema;