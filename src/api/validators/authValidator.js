/**
 * @fileoverview Validation rules for authentication-related endpoints.
 * Uses express-validator for a declarative and robust validation approach.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const { body } = require('express-validator');

/**
 * Validation chain for user registration.
 * Ensures name, email, and password meet security and format requirements.
 */
const validateRegister = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('El nombre debe tener entre 2 y 50 caracteres.')
    .escape(), // Sanitize input to prevent XSS
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Debe proporcionar un email válido.')
    .escape(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('La contraseña debe tener al menos 8 caracteres.')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('La contraseña debe contener al menos una letra mayúscula, una minúscula y un número.')
    .escape(),
];

/**
 * Validation chain for user login.
 * Focuses on valid email and non-empty password.
 */
const validateLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Debe proporcionar un email válido.')
    .escape(),
  body('password')
    .notEmpty()
    .withMessage('La contraseña es requerida.')
    .escape(),
];

/**
 * Validation chain for token refresh.
 * Ensures the refresh token is present.
 */
const validateRefreshToken = [
  body('refreshToken')
    .notEmpty()
    .withMessage('El refresh token es requerido.')
    .escape(),
];

module.exports = {
  validateRegister,
  validateLogin,
  validateRefreshToken,
};