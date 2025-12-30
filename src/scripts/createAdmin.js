/**
 * @fileoverview Interactive script to create an administrator user.
 * This script connects to the database and prompts for user details to create a new admin.
 */

const inquirer = require('inquirer');
const mongoose = require('mongoose');
const config = require('../config');
const UserModel = require('../infrastructure/persistence/models/UserModel');
const { USER_ROLES } = require('../shared/utils/constants');

const promptAdminDetails = async () => {
  return inquirer.prompt([
    {
      type: 'input',
      name: 'name',
      message: "Enter the admin's full name:",
      validate: (input) => input.trim() !== '' || 'Name cannot be empty.',
    },
    {
      type: 'input',
      name: 'email',
      message: "Enter the admin's email:",
      validate: (input) => /\S+@\S+\.\S+/.test(input) || 'Please enter a valid email address.',
    },
    {
      type: 'password',
      name: 'password',
      message: "Enter the admin's password:",
      mask: '*',
      validate: (input) => input.length >= 8 || 'Password must be at least 8 characters long.',
    },
  ]);
};

const createAdmin = async () => {
  console.log('🚀 Starting admin creation process...');
  try {
    await mongoose.connect(config.get('database.uri'), config.get('database.options'));
    console.log('✅ Connected to the database.');

    const { name, email, password } = await promptAdminDetails();

    // Check if user already exists
    const existingUser = await UserModel.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      console.log(`❌ Error: A user with email '${email}' already exists.`);
      return;
    }

    // Create the new admin user
    const adminUser = new UserModel({
      name,
      email: email.toLowerCase(),
      password, // Will be hashed by the pre-save hook in the model
      roles: [USER_ROLES.ADMIN],
    });

    await adminUser.save();

    console.log(`✅ Success! Admin user '${email}' has been created.`);
  } catch (error) {
    console.error('❌ An error occurred during admin creation:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from the database.');
  }
};

createAdmin();