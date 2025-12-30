/**
 * @fileoverview Routes for raffles (v1).
 * @author Your AI Assistant
 * @version 1.0.0
 */

const express = require('express');
const router = express.Router();

const { validateRaffleCreation } = require('../../validators/raffleValidator');
const { authenticate } = require('../../../infrastructure/middleware/security/auth');
const raffleController = require('../../../application/controllers/raffleController');

/**
 * @route   POST /api/v1/raffles
 * @desc    Create a new raffle
 * @access   Private (Admin)
 */
router.post('/', authenticate, validateRaffleCreation, raffleController.createRaffle);

/**
 * @route   GET /api/v1/raffles
 * @desc    Get a list of all raffles
 * @access   Public
 */
router.get('/', raffleController.getRaffles);

/**
 * @route   GET /api/v1/raffles/:id
 * @desc    Get a single raffle by ID
 * @access   Public
 */
router.get('/:id', raffleController.getRaffleById);

module.exports = router;