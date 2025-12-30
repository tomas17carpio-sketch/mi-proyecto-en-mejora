/**
 * @fileoverview Base class for all Value Objects in the domain model.
 * A Value Object is defined by its attributes, not by its identity.
 * It is immutable and its equality is based on the value of its properties.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * Represents a Value Object, a fundamental concept in Domain-Driven Design.
 * Value Objects are objects that are defined by their values, not by their identity.
 * They are immutable and are compared based on the equality of their properties.
 */
class ValueObject {
  /**
   * Creates an instance of a ValueObject.
   * @param {Object<string, any>} attributes - The properties that define the value object.
   * @throws {Error} If attributes is not a non-null plain object.
   */
  constructor(attributes) {
    if (!attributes || typeof attributes !== 'object' || Array.isArray(attributes)) {
      throw new Error('ValueObject: Attributes must be a non-null plain object.');
    }

    /**
     * The properties that define the value object.
     * The entire attributes object is frozen to ensure immutability.
     * @type {Object<string, any>}
     * @readonly
     */
    Object.defineProperties(this, {
      _attributes: { value: Object.freeze({ ...attributes }), enumerable: true, writable: false },
    });
  }

  /**
   * Gets the value of a specific attribute.
   * @param {string} key - The attribute key.
   * @returns {any} The attribute's value.
   */
  get(key) {
    return this._attributes[key];
  }

  /**
   * Gets all attributes as a plain object.
   * @returns {Object<string, any>} A copy of the internal attributes object.
   */
  getAttributes() {
    return { ...this._attributes };
  }

  /**
   * Checks for deep equality between this value object and another.
   * Two value objects are equal if their attributes are deeply equal.
   * @param {ValueObject} other - The other value object to compare against.
   * @returns {boolean} True if the objects are equal, false otherwise.
   */
  equals(other) {
    if (!(other instanceof ValueObject) || this.constructor.name !== other.constructor.name) {
      return false;
    }

    const thisKeys = Object.keys(this._attributes);
    const otherKeys = Object.keys(other._attributes);

    if (thisKeys.length !== otherKeys.length) {
      return false;
    }

    for (const key of thisKeys) {
      if (!otherKeys.includes(key)) {
        return false;
      }
      // A simple deep equality check. For complex objects, a more robust library might be needed.
      if (JSON.stringify(this._attributes[key]) !== JSON.stringify(other._attributes[key])) {
        return false;
      }
    }

    return true;
  }

  /**
   * Returns a plain object representation of the value object.
   * @returns {Object<string, any>} The attributes of the value object.
   */
  toObject() {
    return this.getAttributes();
  }

  /**
   * Returns a JSON string representation of the value object.
   * @returns {string} The JSON string.
   */
  toJSON() {
    return JSON.stringify(this.toObject());
  }
}

module.exports = ValueObject;