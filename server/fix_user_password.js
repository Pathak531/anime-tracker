const mongoose = require('mongoose');
const User = require('./src/models/User');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: './env.local' });

async function fixUserPassword() {
  try {
    console.log('🔧 Fixing User Password...\n');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anime-tracker');
    console.log('✅ Connected to MongoDB');

    // Find the admin user
    const adminUser = await User.findOne({ username: 'Admin' });
    if (!adminUser) {
      console.log('❌ Admin user not found');
      return;
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Update the user with the hashed password
    adminUser.password = hashedPassword;
    await adminUser.save();

    console.log('✅ Admin user password updated successfully');
    console.log('Username: Admin');
    console.log('Password: password123');

    // Also fix the testuser
    const testUser = await User.findOne({ username: 'testuser' });
    if (testUser) {
      testUser.password = hashedPassword;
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
