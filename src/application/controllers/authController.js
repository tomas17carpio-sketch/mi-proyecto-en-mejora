/**
 * Controlador de autenticación
 * Maneja el registro, inicio de sesión y gestión de tokens
 */

const authService = require('../services/authService');
const emailService = require('../services/emailService');
const logger = require('../../shared/utils/logger');

/**
 * Registra un nuevo usuario
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    
    // Registrar usuario
    const user = await authService.register(name, email, password);
    
    // Enviar email de verificación
    await emailService.sendVerificationEmail(user.email, user.verificationToken);
    
    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente. Por favor, verifique su email.',
      data: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    logger.error('Error en el registro:', error);
    next(error);
  }
};

/**
 * Inicia sesión de un usuario
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    // Iniciar sesión
    const authData = await authService.login(email, password);
    
    res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      data: authData
    });
  } catch (error) {
    logger.error('Error en el inicio de sesión:', error);
    next(error);
  }
};

/**
 * Refresca el token de acceso
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    
    // Refrescar token
    const authData = await authService.refreshToken(refreshToken);
    
    res.json({
      success: true,
      message: 'Token refrescado exitosamente',
      data: authData
    });
  } catch (error) {
    logger.error('Error al refrescar token:', error);
    next(error);
  }
};

/**
 * Cierra la sesión de un usuario
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const userId = req.user.id;
    
    // Cerrar sesión
    await authService.logout(userId, refreshToken);
    
    res.json({
      success: true,
      message: 'Sesión cerrada exitosamente'
    });
  } catch (error) {
    logger.error('Error al cerrar sesión:', error);
    next(error);
  }
};

/**
 * Verifica el email de un usuario
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const verifyEmail = async (req, res, next) => {
  try {
    const { token } = req.params;
    
    // Verificar email
    await authService.verifyEmail(token);
    
    res.json({
      success: true,
      message: 'Email verificado exitosamente'
    });
  } catch (error) {
    logger.error('Error al verificar email:', error);
    next(error);
  }
};

/**
 * Envía un email de recuperación de contraseña
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    
    // Enviar email de recuperación
    await authService.sendPasswordResetEmail(email);
    
    res.json({
      success: true,
      message: 'Email de recuperación enviado'
    });
  } catch (error) {
    logger.error('Error al enviar email de recuperación:', error);
    next(error);
  }
};

/**
 * Restablece la contraseña de un usuario
 * @param {Object} req - Objeto de solicitud
 * @param {Object} res - Objeto de respuesta
 * @param {Function} next - Función next
 */
const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    
    // Restablecer contraseña
    await authService.resetPassword(token, password);
    
    res.json({
      success: true,
      message: 'Contraseña restablecida exitosamente'
    });
  } catch (error) {
    logger.error('Error al restablecer contraseña:', error);
    next(error);
  }
};

module.exports = {
  register,
  login,
  refreshToken,
  logout,
  verifyEmail,
  forgotPassword,
  resetPassword
};