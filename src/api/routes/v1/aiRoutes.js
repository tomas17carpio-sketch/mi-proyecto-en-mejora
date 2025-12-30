/**
 * Rutas de IA
 * Maneja las operaciones de inteligencia artificial
 */

const express = require('express');
const router = express.Router();

// Importar middleware de autenticación y validación
const { authenticate } = require('../middleware/security/auth');
const { validateAIRequest } = require('../middleware/../../validators/');
const { aiRateLimit } = require('../middleware/security/sanitizer');

// Importar controladores
const aiController = require('../../../application/controllers/aiController');

// Rutas públicas (con límite de tasa)
router.post('/chat', aiRateLimit, validateAIRequest, aiController.chat);

// Rutas protegidas
router.use(authenticate);

// Rutas de IA
router.post('/analyze', validateAIRequest, aiController.analyzeData);
router.post('/predict', validateAIRequest, aiController.predictOutcome);
router.post('/generate', validateAIRequest, aiController.generateContent);
router.get('/models', aiController.getAvailableModels);
router.get('/usage', aiController.getUsageStatistics);

module.exports = router;