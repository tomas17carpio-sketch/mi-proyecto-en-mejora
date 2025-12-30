/**
 * Servicio de aplicación: AdminService
 * Implementa la lógica de negocio para las operaciones administrativas
 */

const { UserRepository } = require('../repositories/userRepository');
const { RaffleRepository } = require('../repositories/raffleRepository');
const { PaymentRepository } = require('../repositories/paymentRepository');
const { NotFoundError } = require('../../shared/errors/NotFoundError');
const { ValidationError } = require('../../shared/errors/ValidationError');
const logger = require('../../shared/utils/logger');

class AdminService {
  constructor() {
    this.userRepository = new UserRepository();
    this.raffleRepository = new RaffleRepository();
    this.paymentRepository = new PaymentRepository();
  }
  
  /**
   * Obtiene todos los usuarios
   * @param {Object} options - Opciones de consulta
   * @returns {Object} Lista de usuarios y paginación
   */
  async getAllUsers(options = {}) {
    const { page = 1, limit = 10, search, role, status } = options;
    
    const filters = {};
    
    if (search) {
      filters.search = search;
    }
    
    if (role) {
      filters.role = role;
    }
    
    if (status) {
      filters.status = status;
    }
    
    const users = await this.userRepository.findAll(filters, page, limit);
    
    return users;
  }
  
  /**
   * Obtiene un usuario por su ID
   * @param {string} id - ID del usuario
   * @returns {Object} Usuario encontrado
   */
  async getUserById(id) {
    const user = await this.userRepository.findById(id);
    
    if (!user) {
      throw new NotFoundError('Usuario no encontrado');
    }
    
    return user;
  }
  
  /**
   * Actualiza un usuario
   * @param {string} id - ID del usuario
   * @param {Object} updateData - Datos de actualización
   * @returns {Object} Usuario actualizado
   */
  async updateUser(id, updateData) {
    // Verificar que el usuario exista
    const existingUser = await this.userRepository.findById(id);
    
    if (!existingUser) {
      throw new NotFoundError('Usuario no encontrado');
    }
    
    // Actualizar propiedades permitidas
    const allowedUpdates = ['name', 'email', 'role', 'isActive'];
    const updates = {};
    
    Object.keys(updateData).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = updateData[key];
      }
    });
    
    // Actualizar en la base de datos
    const updatedUser = await this.userRepository.update(id, updates);
    
    return updatedUser;
  }
  
  /**
   * Elimina un usuario
   * @param {string} id - ID del usuario
   */
  async deleteUser(id) {
    // Verificar que el usuario exista
    const existingUser = await this.userRepository.findById(id);
    
    if (!existingUser) {
      throw new NotFoundError('Usuario no encontrado');
    }
    
    // Verificar que el usuario no tenga rifas activas
    const activeRaffles = await this.raffleRepository.countByOrganizerIdAndStatus(id, 'active');
    
    if (activeRaffles > 0) {
      throw new ValidationError('No se puede eliminar un usuario con rifas activas');
    }
    
    // Eliminar de la base de datos
    await this.userRepository.delete(id);
  }
  
  /**
   * Obtiene estadísticas del sistema
   * @returns {Object} Estadísticas del sistema
   */
  async getSystemStatistics() {
    // Contar usuarios
    const totalUsers = await this.userRepository.count();
    const activeUsers = await this.userRepository.countByStatus(true);
    const adminUsers = await this.userRepository.countByRole('admin');
    
    // Contar rifas
    const totalRaffles = await this.raffleRepository.count();
    const activeRaffles = await this.raffleRepository.countByStatus('active');
    const completedRaffles = await this.raffleRepository.countByStatus('completed');
    
    // Contar pagos
    const totalPayments = await this.paymentRepository.count();
    const completedPayments = await this.paymentRepository.countByStatus('completed');
    const totalRevenue = await this.paymentRepository.sumByStatus('completed');
    
    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        admins: adminUsers
      },
      raffles: {
        total: totalRaffles,
        active: activeRaffles,
        completed: completedRaffles
      },
      payments: {
        total: totalPayments,
        completed: completedPayments,
        revenue: totalRevenue
      }
    };
  }
  
  /**
   * Genera un reporte de usuarios
   * @param {Object} options - Opciones del reporte
   * @returns {Object} Reporte generado
   */
  async generateUserReport(options = {}) {
    const { format = 'json', startDate, endDate } = options;
    
    // Obtener usuarios en el rango de fechas
    const users = await this.userRepository.findByDateRange(startDate, endDate);
    
    // Generar reporte según el formato
    switch (format) {
      case 'json':
        return users;
      case 'csv':
        // Lógica para generar CSV
        return this.generateCSVReport(users);
      default:
        throw new ValidationError('Formato de reporte no soportado');
    }
  }
  
  /**
   * Genera un reporte CSV
   * @param {Array} data - Datos del reporte
   * @returns {string} Reporte en formato CSV
   * @private
   */
  generateCSVReport(data) {
    // Implementación simplificada
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(item => Object.values(item).join(','));
    
    return [headers, ...rows].join('\n');
  }
}

module.exports = { AdminService };