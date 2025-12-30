const BaseRepository = require('./BaseRepository');
const { ValidationError } = require('./errors');
const bcrypt = require('bcrypt'); // Usamos una librería estándar para hashing de contraseñas

/**
 * Repository for User entities.
 * Extends BaseRepository to provide user-specific data access methods.
 */
class UserRepository extends BaseRepository {
  constructor(dbClient, logger) {
    super(dbClient, logger, 'users');
  }

  /**
   * Creates a new user after validating and hashing the password.
   * @param {object} userData - The user data (name, email, password, etc.).
   * @returns {Promise<object>} The newly created user object (without the password).
   */
  async createUser(userData) {
    const { password, ...otherData } = userData;

    if (!password || password.length < 8) {
      throw new ValidationError('Password must be at least 8 characters long.');
    }

    // Hash the password with a salt round of 10
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const userToCreate = {
      ...otherData,
      password: hashedPassword,
      createdAt: new Date(),
      isActive: true,
    };

    const createdUser = await this.create(userToCreate);
    
    // Never return the password hash in the response
    const { password: _, ...userWithoutPassword } = createdUser;
    return userWithoutPassword;
  }

  /**
   * Finds a user by their email address.
   * @param {string} email - The user's email.
   * @returns {Promise<object|null>} The user object or null if not found.
   */
  async findByEmail(email) {
    this.logger.debug({ email }, `Attempting to find user by email`);
    return this.findOne({ email: email.toLowerCase() });
  }

  /**
   * Verifies a user's password against the stored hash.
   * @param {string} email - The user's email.
   * @param {string} plainTextPassword - The password to verify.
   * @returns {Promise<object|null>} The user object if successful, null otherwise.
   */
  async verifyPassword(email, plainTextPassword) {
    const user = await this.findByEmail(email);
    if (!user) {
      this.logger.warn({ email }, 'Password verification attempted on non-existent user');
      return null;
    }

    const isMatch = await bcrypt.compare(plainTextPassword, user.password);
    if (!isMatch) {
      this.logger.warn({ email }, 'Password verification failed');
      return null;
    }

    this.logger.info({ email }, 'Password verification successful');
    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }
}

module.exports = UserRepository;