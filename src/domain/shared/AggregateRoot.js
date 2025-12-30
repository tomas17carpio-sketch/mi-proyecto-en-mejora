/**
 * @fileoverview Base class for all aggregate roots in the domain model.
 * An Aggregate Root is a cluster of associated objects that are treated as a single unit for data changes.
 * It enforces business invariants and is the sole source of domain events within its boundary.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const Entity = require('./Entity');
const DomainEvent = require('./DomainEvent');

/**
 * Represents an aggregate root, a core concept in Domain-Driven Design.
 * It is an entity that controls access to all other entities within the aggregate.
 * It is responsible for ensuring the consistency of business rules (invariants).
 * It also acts as the factory for domain events originating from the aggregate.
 */
class AggregateRoot extends Entity {
  /**
   * Creates an instance of an AggregateRoot.
   * @param {string|null} [id] - The unique identifier for the aggregate root.
   * @param {Date|null} [createdAt] - The creation timestamp.
   * @param {Date|null} [updatedAt] - The last update timestamp.
   */
  constructor(id, createdAt, updatedAt) {
    super(id, createdAt, updatedAt);

    /**
     * A list of domain events that have been generated within this aggregate
     * but have not yet been dispatched to the event bus.
     * @type {DomainEvent[]}
     * @private
     */
    this._domainEvents = [];
  }

  /**
   * Gets a copy of the list of uncommitted domain events.
   * This is typically called by an application service to retrieve events for dispatching.
   * @returns {DomainEvent[]} An array of uncommitted domain events.
   */
  getUncommittedEvents() {
    // Return a copy to prevent external modification of the internal array.
    return [...this._domainEvents];
  }

  /**
   * Clears the list of uncommitted domain events.
   * This should be called immediately after the events have been successfully dispatched.
   * @returns {void}
   */
  markEventsAsCommitted() {
    this._domainEvents = [];
  }

  /**
   * Adds a domain event to the list of uncommitted events.
   * This is the primary way for an aggregate to signal that a significant state change has occurred.
   * The event is constructed with the aggregate's ID and the current version.
   * @protected
   * @param {typeof DomainEvent} EventClass - The class of the domain event to be created.
   * @param {Object<string, any>} eventData - The payload for the domain event.
   * @returns {void}
   */
  _addDomainEvent(EventClass, eventData) {
    if (!EventClass || !(EventClass.prototype instanceof DomainEvent)) {
      throw new Error('AggregateRoot: EventClass must be a constructor that extends DomainEvent.');
    }
    if (!eventData || typeof eventData !== 'object') {
      throw new Error('AggregateRoot: Event data must be a non-null object.');
    }

    const event = new EventClass(this.id, eventData, this.version, new Date());
    this._domainEvents.push(event);
  }

  /**
   * Returns a plain object representation of the aggregate root.
   * It extends the base `toObject` method to include a flag indicating if there are uncommitted events.
   * @returns {Object<string, any>} A plain object representation.
   */
  toObject() {
    const baseObject = super.toObject();
    return {
      ...baseObject,
      hasUncommittedEvents: this._domainEvents.length > 0,
    };
  }
}

module.exports = AggregateRoot;