const { DatabaseError, NotFoundError } = require('./errors');

/**
 * Abstract base repository class.
 * Provides a standard set of CRUD operations and enforces a consistent interface.
 * It is designed to be extended by specific entity repositories.
 *
 * @abstract
 */
class BaseRepository {
  /**
   * @param {object} dbClient - The database client or connection object.
   * @param {object} logger - A logger instance (e.g., Winston, Pino).
   * @param {string} collectionName - The name of the table or collection.
   */
  constructor(dbClient, logger, collectionName) {
    if (new.target === BaseRepository) {
      throw new TypeError("Cannot construct BaseRepository instances directly");
    }
    this.dbClient = dbClient;
    this.logger = logger;
    this.collectionName = collectionName;
  }

  /**
   * Creates a new record in the database.
   * @param {object} data - The data for the new record.
   * @returns {Promise<object>} The newly created record.
   */
  async create(data) {
    const operation = `create.${this.collectionName}`;
    this.logger.info({ data }, `Attempting to create a new ${this.collectionName.slice(0, -1)}`);
    try {
      // Assuming a generic 'insertOne' or 'create' method on the dbClient
      const result = await this.dbClient.insertOne(this.collectionName, data);
      this.logger.info({ id: result.insertedId }, `Successfully created ${this.collectionName.slice(0, -1)} with ID ${result.insertedId}`);
      return { _id: result.insertedId, ...data };
    } catch (error) {
      this.logger.error({ error, data }, `Failed to create ${this.collectionName.slice(0, -1)}`);
      throw new DatabaseError(operation, error);
    }
  }

  /**
   * Finds a record by its unique identifier.
   * @param {string|number} id - The identifier of the record.
   * @returns {Promise<object|null>} The found record or null if not found.
   */
  async findById(id) {
    const operation = `findById.${this.collectionName}`;
    this.logger.debug({ id }, `Attempting to find ${this.collectionName.slice(0, -1)} by ID`);
    try {
      const result = await this.dbClient.findOne(this.collectionName, { _id: id });
      if (!result) {
        throw new NotFoundError(this.collectionName, id);
      }
      this.logger.debug({ id }, `Successfully found ${this.collectionName.slice(0, -1)}`);
      return result;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      this.logger.error({ error, id }, `Failed to find ${this.collectionName.slice(0, -1)} by ID`);
      throw new DatabaseError(operation, error);
    }
  }

  /**
   * Finds a single record based on a filter.
   * @param {object} filter - The query filter.
   * @returns {Promise<object|null>} The found record or null.
   */
  async findOne(filter) {
    const operation = `findOne.${this.collectionName}`;
    this.logger.debug({ filter }, `Attempting to find one ${this.collectionName.slice(0, -1)}`);
    try {
      const result = await this.dbClient.findOne(this.collectionName, filter);
      this.logger.debug({ filter, found: !!result }, `Find one operation completed`);
      return result;
    } catch (error) {
      this.logger.error({ error, filter }, `Failed to find one ${this.collectionName.slice(0, -1)}`);
      throw new DatabaseError(operation, error);
    }
  }

  /**
   * Finds multiple records based on a filter.
   * @param {object} filter - The query filter.
   * @param {object} options - Additional options like sort, limit, etc.
   * @returns {Promise<object[]>} An array of found records.
   */
  async findMany(filter = {}, options = {}) {
    const operation = `findMany.${this.collectionName}`;
    this.logger.debug({ filter, options }, `Attempting to find many ${this.collectionName}`);
    try {
      const results = await this.dbClient.findMany(this.collectionName, filter, options);
      this.logger.info({ count: results.length }, `Found ${results.length} ${this.collectionName}`);
      return results;
    } catch (error) {
      this.logger.error({ error, filter, options }, `Failed to find many ${this.collectionName}`);
      throw new DatabaseError(operation, error);
    }
  }

  /**
   * Updates a record by its ID.
   * @param {string|number} id - The identifier of the record to update.
   * @param {object} updateData - The data to update.
   * @returns {Promise<object>} The updated record.
   */
  async update(id, updateData) {
    const operation = `update.${this.collectionName}`;
    this.logger.info({ id, updateData }, `Attempting to update ${this.collectionName.slice(0, -1)}`);
    try {
      // Ensure we don't overwrite the ID
      const { _id, ...dataToUpdate } = updateData;
      const result = await this.dbClient.updateOne(this.collectionName, { _id: id }, { $set: dataToUpdate });
      
      if (result.matchedCount === 0) {
        throw new NotFoundError(this.collectionName, id);
      }
      
      this.logger.info({ id }, `Successfully updated ${this.collectionName.slice(0, -1)}`);
      return this.findById(id); // Return the full updated document
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      this.logger.error({ error, id, updateData }, `Failed to update ${this.collectionName.slice(0, -1)}`);
      throw new DatabaseError(operation, error);
    }
  }

  /**
   * Deletes a record by its ID.
   * @param {string|number} id - The identifier of the record to delete.
   * @returns {Promise<boolean>} True if deletion was successful, false otherwise.
   */
  async delete(id) {
    const operation = `delete.${this.collectionName}`;
    this.logger.info({ id }, `Attempting to delete ${this.collectionName.slice(0, -1)}`);
    try {
      const result = await this.dbClient.deleteOne(this.collectionName, { _id: id });
      if (result.deletedCount === 0) {
        throw new NotFoundError(this.collectionName, id);
      }
      this.logger.info({ id }, `Successfully deleted ${this.collectionName.slice(0, -1)}`);
      return true;
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      this.logger.error({ error, id }, `Failed to delete ${this.collectionName.slice(0, -1)}`);
      throw new DatabaseError(operation, error);
    }
  }
}

module.exports = BaseRepository;