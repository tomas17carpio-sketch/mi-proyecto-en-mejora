/**
 * @fileoverview The repository interface for the User aggregate.
 * Defines the contract that any User repository implementation must follow.
 * This is a key piece for decoupling the domain from the infrastructure.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const Entity = require('../shared/Entity');

/**
 * Defines the contract for a User repository.
 * This interface is not instantiated. It serves as a structural guide.
 */
class IUserRepository {
  /**
   * Finds a user by their unique email address.
   * @param {string} email - The email address to search for.
   * @returns {Promise<import('./User').User|null>} A promise that resolves with the User entity or null if not found.
   */
  async findByEmail(email) {
    throw new Error('Method findByEmail() must be implemented.');
  }

  /**
   * Finds a user by their unique identifier.
   * @param {string} id - The ID of the user to find.
   * @returns {Promise<import('./User').User|null>} A promise that resolves with the User entity or null if not found.
   */
  async findById(id) {
    throw new Error('Method findById() must be implemented.');
  }

  /**
   * Saves a new user or updates an existing one.
   * This method handles both creation and updates based on the entity's state.
   * @param {import('./User').User} user - The User aggregate to save.
   * @returns {Promise<import('./User').User>} A promise that resolves with the saved User entity.
   */
  async save(user) {
    throw new Error('Method save() must be implemented.');
  }

  /**
   * Finds a user by their role.
   * @param {import('./UserRoles').UserRoles} role - The role to filter by.
   * @returns {Promise<import('./User').User[]>} A promise that resolves with an array of User entities.
   */
  async findByRole(role) {
    throw new Error('Method findByRole() must be implemented.');
  }
}

module.exports = IUserRepository;