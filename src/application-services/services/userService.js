const { userRepository } = require('../repositories/userRepository'); // ✅ Ruta corregida

class UserService {
  static async findByEmail(email) {
    return await userRepository.findByEmail(email);
  }
  
  static async create(userData) {
    return await userRepository.create(userData);
  }
}

module.exports = UserService;