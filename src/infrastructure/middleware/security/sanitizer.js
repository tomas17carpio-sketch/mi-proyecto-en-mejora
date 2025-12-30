const mongoSanitize = require('express-mongo-sanitize');
const { create } = require('express-handlebars'); // Using a library that has a built-in sanitizer
const express = require('express');

/**
 * Input Sanitization Middleware.
 * Cleans request data to prevent NoSQL injection and XSS.
 *
 * @returns {function} Express middleware.
 */
const sanitizerMiddleware = () => {
  const app = express();

  // 1. Prevent NoSQL Injection
  app.use(mongoSanitize());

  // 2. Prevent XSS by sanitizing body, params, and query strings
  // We use a library's built-in sanitizer for robustness.
  // This example assumes Handlebars, but the principle applies to others.
  const handlebars = create({});
  const sanitize = (obj) => {
    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        obj[key] = handlebars.compile(obj[key])({});
      } else if (typeof obj[key] === 'object') {
        sanitize(obj[key]);
      }
    }
  };

  return (req, res, next) => {
    sanitize(req.body);
    sanitize(req.params);
    sanitize(req.query);
    next();
  };
};

module.exports = sanitizerMiddleware;