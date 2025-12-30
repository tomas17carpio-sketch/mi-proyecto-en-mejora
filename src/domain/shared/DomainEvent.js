/**
 * @fileoverview Represents a domain event, an immutable record of something that happened in the domain.
 * This is cornerstone of event-driven architectures within the domain model.
 * @author Your AI Assistant
 * @version 1.0.0
 */

/**
 * Represents an immutable event that occurred within the domain.
 * Domain events are a core concept in Domain-Driven Design (DDD) for capturing state changes.
 */
class DomainEvent {
  /**
   * Creates an instance of a DomainEvent.
   * @param {string} eventType - The specific type of event (e.g., 'RaffleCreated', 'TicketPurchased'). Must be a non-empty string.
   * @param {string} aggregateId - The ID of the aggregate root that originated this event. Essential for event sourcing and tracing.
   * @param {Object<string, any>} data - The payload of the event. Contains all relevant data about the event occurrence. Must be a plain object.
   * @param {number} [version=1] - The version of the aggregate that generated the event. Useful for concurrency control and event replay.
   * @param {Date} [occurredOn] - The exact timestamp when the event occurred. If not provided, the current time is used.
   * @throws {Error} If eventType, aggregateId, or data are invalid.
   */
  constructor(eventType, aggregateId, data, version = 1, occurredOn = new Date()) {
    // --- Robust Input Validation ---
    if (!eventType || typeof eventType !== 'string') {
      throw new Error('DomainEvent: EventType must be a non-empty string.');
    }
    if (!aggregateId || typeof aggregateId !== 'string') {
      throw new Error('DomainEvent: AggregateId must be a non-empty string.');
    }
    if (data === undefined || data === null || typeof data !== 'object' || Array.isArray(data)) {
      throw new Error('DomainEvent: Data must be a non-null plain object.');
    }

    // --- Immutability Enforcement ---
    // Using Object.defineProperties with `writable: false` ensures properties cannot be reassigned after instantiation.
    // This is critical for maintaining the integrity of the event as a historical fact.
    Object.defineProperties(this, {
      /**
       * The type of the event.
       * @type {string}
       * @readonly
       */
      _eventType: { value: eventType, enumerable: true, writable: false },

      /**
       * The ID of the aggregate that generated the event.
       * @type {string}
       * @readonly
       */
      _aggregateId: { value: aggregateId, enumerable: true, writable: false },

      /**
       * The payload of the event.
       * The data object itself is also frozen to prevent deep mutations.
       * @type {Object<string, any>}
       * @readonly
       */
      _data: { value: Object.freeze({ ...data }), enumerable: true, writable: false },

      /**
       * The version of the aggregate at the time of the event.
       * @type {number}
       * @readonly
       */
      _version: { value: version, enumerable: true, writable: false },

      /**
       * The timestamp when the event occurred.
       * @type {Date}
       * @readonly
       */
      _occurredOn: { value: new Date(occurredOn), enumerable: true, writable: false },
    });
  }

  // --- Public Getters for Controlled Access ---
  /** @returns {string} The event type. */
  get eventType() { return this._eventType; }

  /** @returns {string} The aggregate ID. */
  get aggregateId() { return this._aggregateId; }

  /** @returns {Object<string, any>} The immutable event data payload. */
  get data() { return this._data; }

  /** @returns {number} The aggregate version. */
  get version() { return this._version; }

  /** @returns {Date} The occurrence timestamp. */
  get occurredOn() { return this._occurredOn; }

  /**
   * Returns a plain, serializable object representation of the event.
   * This is ideal for persisting to an event store or publishing to a message broker.
   * The date is converted to an ISO 8601 string for standardization.
   * @returns {Object<string, any>} A plain object representation of the domain event.
   */
  toObject() {
    return {
      eventType: this.eventType,
      aggregateId: this.aggregateId,
      data: this.data,
      version: this.version,
      occurredOn: this.occurredOn.toISOString(),
    };
  }

  /**
   * Returns a JSON string representation of the event.
   * @returns {string} The JSON string.
   */
  toJSON() {
    return JSON.stringify(this.toObject());
  }
}

module.exports = DomainEvent;