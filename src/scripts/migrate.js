/**
 * @fileoverview Script to run database migrations.
 * This script uses the 'migrate-mongo' library to apply pending migrations.
 * It assumes you have a 'migrate-mongo-config.js' file in your project root.
 */

const { migrate } = require('migrate-mongo');
const config = require('../config');

const runMigrations = async () => {
  console.log('🚀 Starting database migration process...');
  try {
    // The migrate library automatically looks for a config file
    // You can point it to your config if needed
    const { db, client } = await migrate.database.connect();
    const migratedItems = await migrate.up(db, client);
    
    if (migratedItems.length === 0) {
      console.log('✅ No pending migrations to run.');
    } else {
      console.log(`✅ Successfully migrated ${migratedItems.length} item(s):`);
      migratedItems.forEach(item => console.log(`   - ${item.fileName}`));
    }
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
};

runMigrations();