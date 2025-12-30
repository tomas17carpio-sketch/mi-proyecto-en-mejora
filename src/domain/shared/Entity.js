/**
 * @fileoverview Base class for all domain entities.
 * Implements core domain patterns like identity, timestamps, and immutability principles.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const { v4: uuidv4 } = require('uuid');

/**
 * Represents the base class for all entities in the domain model.
 * An entity is an object that has a distinct identity that runs through time and different states.
 */
class Entity {
  /**
   * Creates an instance of an Entity.
   * @param {string|null} [id] - The unique identifier for the entity. If null, a new UUID v4 will be generated.
   * @param {Date|null} [createdAt] - The creation timestamp. If null, the current date is used.
   * @param {Date|null} [updatedAt] - The last update timestamp. If null, the current date is used.
   */
  constructor(id = null, createdAt = null, updatedAt = null) {
    /**
     * The unique identifier for the entity.
     * @type {string}
     * @readonly
     */
    this._id = id || uuidv4();

    /**
     * The timestamp when the entity was created.
     * @type {Date}
     * @readonly
     */
    this._createdAt = createdAt || new Date();

    /**
     * The timestamp when the entity was last updated.
     * @type {Date}
     * @private
     */
    this._updatedAt = updatedAt || new Date();
  }

  /**
   * Gets the unique identifier of the entity.
   * @returns {string} The entity's ID.
   */
  get id() {
    return this._id;
  }

  /**
   * Gets the creation timestamp of the entity.
   * @returns {Date} The creation date.
   */
  get createdAt() {
    return this._createdAt;
  }

  /**
   * Gets the last update timestamp of the entity.
   * @returns {Date} The last update date.
   */
  get updatedAt() {
    return this._updatedAt;
  }

  /**
   * Checks if the entity is new (i.e., not yet persisted).
   * An entity is considered new if its ID is a UUID v4, which is the default for new entities.
   * @returns {boolean} True if the entity is new, false otherwise.
   */
  isNew() {
    // This is a simple heuristic. In a real app, you might compare against a specific
    // format for persisted IDs vs. generated ones.
    return this._id === uuidv4(this._id);
  }

  /**
   * Updates the 'updatedAt' timestamp to the current time.
   * This should be called internally by the entity whenever a state change occurs.
   * @private
   * @returns {void}
   */
  _touch() {
    this._updatedAt = new Date();
  }

  /**
   * Returns a plain object representation of the entity.
   * Useful for serialization (e.g., sending a JSON response).
   * Private properties are exposed with their public names.
   * @returns {Object<string, any>} A plain object representation.
   */
  toObject() {
    return {
      id: this.id,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }

  /**
   * Compares this entity to another based on their identity (ID).
   * @param {Entity} other - The other entity to compare against.
   * @returns {boolean} True if the entities have the same ID, false otherwise.
   */
  equals(other) {
    if (!(other instanceof Entity)) {
      return false;
    }
    return this.id === other.id;
  }
}

module.exports = Entity;