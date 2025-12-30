/**
 * @fileoverview Mapper between the User persistence model and the User domain entity.
 * This mapper is responsible for converting data representations between the infrastructure
 * layer (Mongoose model) and the domain layer (plain object), ensuring complete decoupling.
 */

/**
 * Represents a User entity in the domain layer.
 * It's a plain object, free from any infrastructure-specific details.
 * @typedef {object} UserDomain
 * @property {string} id - The unique identifier of the user.
 * @property {string} name - The user's full name.
 * @property {string} email - The user's email address.
 * @property {boolean} isActive - Whether the user account is active.
 * @property {Date} createdAt - The date the user was created.
 */

class UserPersistenceMapper {
  /**
   * Converts a User persistence model instance to a User domain entity.
   * @param {import('../models/UserModel')} userDocument - The Mongoose user document.
   * @returns {UserDomain|null} The corresponding domain entity or null if input is null/undefined.
   */
  static toDomain(userDocument) {
    if (!userDocument) {
      return null;
    }

    // The `toObject()` method from Mongoose provides a plain JS object.
    // We then destructure and rename `_id` to `id` for the domain.
    const { _id, __v, password, ...userObject } = userDocument.toObject();

    return {
      id: _id.toString(),
      ...userObject,
    };
  }

  /**
   * Converts a User domain entity to a format suitable for persistence.
   * This is typically used when creating or updating a user.
   * @param {UserDomain} userEntity - The domain user entity.
   * @returns {object} An object with the fields to be persisted.
   */
  static toPersistence(userEntity) {
    if (!userEntity) {
      return null;
    }

    // The persistence layer expects `_id`, not `id`.
    // We remove `id` and let Mongoose handle `_id` generation for new documents.
    // For updates, the service layer would provide the `_id` separately.
    const { id, ...persistenceData } = userEntity;

    return persistenceData;
  }
}

module.exports = UserPersistenceMapper;