const mongoose = require('mongoose');
const User = require('./src/models/User');
require('dotenv').config({ path: './env.local' });

async function fixUserPassword() {
  try {
    console.log('🔧 Fixing User Password (Correct Method)...\n');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anime-tracker');
    console.log('✅ Connected to MongoDB');

    // Find the admin user
    const adminUser = await User.findOne({ username: 'Admin' });
    if (!adminUser) {
      console.log('❌ Admin user not found');
      return;
    }

    // Set the password directly (the pre-save hook will hash it)
    adminUser.password = 'password123';
    await adminUser.save();

    console.log('✅ Admin user password updated successfully');
    console.log('Username: Admin');
    console.log('Password: password123');

    // Also fix the testuser
    const testUser = await User.findOne({ username: 'testuser' });
    if (testUser) {
      testUser.password = 'password123';
      await testUser.save();
      console.log('✅ Test user password also updated');
      console.log('Username: testuser');
      console.log('Password: password123');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
  }
}

fixUserPassword();
