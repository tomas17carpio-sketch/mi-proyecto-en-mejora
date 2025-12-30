/**
 * @fileoverview Base concept for all mappers in the application layer.
 * Mappers are responsible for translating between Data Transfer Objects (DTOs) and Domain Entities.
 * This class serves as a structural base to ensure consistency across all mappers.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * Base class for all mappers.
 * It defines the contract for transforming data between different layers (e.g., DTO to Domain Entity).
 * While mappers are often implemented with static methods, this class provides a conceptual anchor.
 */
class BaseMapper {
  /**
   * Transforms a single object from a source type to a target type.
   * This is a template method that should be implemented by concrete mappers.
   * @template TSource, TTarget
   * @param {TSource} source - The source object to transform.
   * @returns {TTarget|null} The transformed object, or null if source is null/undefined.
   * @protected
   */
  static mapSingle(source) {
    if (source === null || source === undefined) {
      return null;
    }
    // Concrete mappers will override this logic.
    throw new Error('mapSingle method must be implemented by concrete mapper.');
  }

  /**
   * Transforms an array of objects from a source type to a target type.
   * @template TSource, TTarget
   * @param {TSource[]} sourceArray - The array of source objects to transform.
   * @returns {TTarget[]} The array of transformed objects.
   * @protected
   */
  static mapArray(sourceArray) {
    if (!Array.isArray(sourceArray)) {
      return [];
    }
    return sourceArray.map(item => this.mapSingle(item));
  }
}

module.exports = BaseMapper;