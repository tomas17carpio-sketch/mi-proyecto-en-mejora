const mongoose = require('mongoose');
const config = require('../config');

// Set the test environment
process.env.NODE_ENV = 'test';

beforeAll(async () => {
  // Connect to the in-memory database before running any tests
  await mongoose.connect(config.get('database.uri'), config.get('database.options'));
});

afterAll(async () => {
  // Disconnect from the database after all tests have run
  await mongoose.connection.close();
});

beforeEach(async () => {
  // Reset all collections before each test to ensure isolation
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    const collection = collections[key];
    await collection.deleteMany({});
  }
});