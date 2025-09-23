const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/User');

async function createAdminUser() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/anime-tracker');
    console.log('Connected to database');

    const username = 'Admin';
    const email = 'admin@gmail.com';
    const password = 'Admin@123';

    // Check if user already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      console.log('Admin user already exists. Updating password...');

      // Update the password (let the User model pre-save hook handle hashing)
      existingUser.password = password;
      await existingUser.save();

      console.log('✅ Admin user password updated successfully');
      console.log('Login credentials:');
      console.log('Username: Admin');
      console.log('Password: Admin@123');
      process.exit(0);
    }

    // Create new user (let the User model pre-save hook handle hashing)
    const user = new User({
      username,
      email,
      password: password,
      isAdmin: true,
    });

    await user.save();
    console.log('✅ Admin user created successfully');
    console.log('Login credentials:');
    console.log('Username: Admin');
    console.log('Password: Admin@123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  }
}

createAdminUser();
