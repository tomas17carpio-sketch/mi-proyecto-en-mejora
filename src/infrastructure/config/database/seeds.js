const fs = require('fs').promises;
const path = require('path');
const config = require('../../index');
const { connectDB } = require('./connection');

// Import models from the infrastructure layer
const UserModel = require('../../../infrastructure/persistence/models/UserModel');
const RaffleModel = require('../../../infrastructure/persistence/models/RaffleModel');

/**
 * Reads a JSON file from the data directory.
 * @param {string} filename - The name of the JSON file.
 * @returns {Promise<object[]>} The parsed JSON data.
 */
const readSeedData = async (filename) => {
  const filePath = path.join(__dirname, 'data', filename);
  const data = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(data);
};

/**
 * Seeds users into the database.
 * This operation is idempotent.
 */
const seedUsers = async () => {
  console.log('🌱 Seeding users...');
  const users = await readSeedData('users.json');
  
  for (const user of users) {
    await UserModel.findOneAndUpdate(
      { email: user.email },
      user,
      { upsert: true, new: true }
    );
  }
  console.log('✅ Users seeded successfully.');
};

/**
 * Seeds raffles into the database.
 * This operation is idempotent.
 */
const seedRaffles = async () => {
  console.log('🌱 Seeding raffles...');
  const raffles = await readSeedData('raffles.json');
  
  for (const raffle of raffles) {
    await RaffleModel.findOneAndUpdate(
      { title: raffle.title },
      raffle,
      { upsert: true, new: true }
    );
  }
  console.log('✅ Raffles seeded successfully.');
};

/**
 * Main seeding function.
 * Connects to the database and runs all seeders in order.
 * It will not run in the production environment.
 */
const runSeeds = async () => {
  if (config.util.getEnv('NODE_ENV') === 'production') {
    console.log('🛑 Seeding is disabled in production environment.');
    return;
  }

  console.log('🚀 Starting database seeding process...');
  try {
    await connectDB(console); // Using console as a simple logger for the script
    await seedUsers();
    await seedRaffles();
    console.log('🎉 Database seeding completed!');
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  } finally {
    // Disconnect from the database after seeding
    // Note: The connection object is not directly exposed here, a more robust solution
    // might involve passing the db instance or having a global disconnect function.
    // For this script, we rely on mongoose's connection management.
    const mongoose = require('mongoose');
    await mongoose.disconnect();
    console.log('🔌 Disconnected from database.');
  }
};

// Allow running specific seeders from the command line
// e.g., node seeds.js users
const runSpecificSeeder = async (seederName) => {
  if (config.util.getEnv('NODE_ENV') === 'production') {
    console.log('🛑 Seeding is disabled in production environment.');
    return;
  }

  console.log(`🚀 Starting specific seeder: ${seederName}...`);
  try {
    await connectDB(console);
    switch (seederName) {
      case 'users':
        await seedUsers();
        break;
      case 'raffles':
        await seedRaffles();
        break;
      default:
        console.error(`❌ Unknown seeder: ${seederName}`);
        process.exit(1);
    }
    console.log('🎉 Specific seeder completed!');
  } catch (error) {
    console.error('❌ Error during seeding:', error);
    process.exit(1);
  } finally {
    const mongoose = require('mongoose');
    await mongoose.disconnect();
    console.log('🔌 Disconnected from database.');
  }
};

// --- Script Execution ---
// Get the seeder name from command line arguments
const args = process.argv.slice(2);
if (args.length > 0) {
  runSpecificSeeder(args[0]);
} else {
  runSeeds();
}

// Export functions for potential programmatic use
module.exports = {
  runSeeds,
  seedUsers,
  seedRaffles,
};