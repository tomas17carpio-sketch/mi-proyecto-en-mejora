/**
 * @fileoverview Script to seed the database with initial data.
 * This is a simple runner for the seeding logic defined in the config folder.
 */

const { runSeeds } = require('../config/database/seeds');

console.log('🚀 Invoking the main seeding process...');
runSeeds();