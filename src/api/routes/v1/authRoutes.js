/**
 * @fileoverview Routes for authentication (v1).
 * Defines endpoints for user registration, login, token management, etc.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const express = require('express');
const router = express.Router();

// Importar validadores y controladores desde sus respectivas capas
const { validateRegister, validateLogin, validateRefreshToken } = require('../../validators/authValidator');
const { authenticate } = require('../../../infrastructure/middleware/security/auth');
const authController = require('../../../application/controllers/authController');

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user
 * @access   Public
 */
router.post('/register', validateRegister, authController.register);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Authenticate user and get tokens
 * @access   Public
 */
router.post('/login', validateLogin, authController.login);

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Refresh access token using a refresh token
 * @access   Public
 */
router.post('/refresh', validateRefreshToken, authController.refreshToken);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user (invalidate token)
 * @access   Private
 */
router.post('/logout', authenticate, authController.logout);

module.exports = router;