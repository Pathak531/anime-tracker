const mongoose = require('mongoose');
const User = require('./src/models/User');
require('dotenv').config({ path: './env.local' });

async function checkUsers() {
  try {
    console.log('🔍 Checking Users in Database...\n');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anime-tracker');
    console.log('✅ Connected to MongoDB');

    // Get all users
    const users = await User.find({}, 'username email isAdmin').limit(10);
    console.log(`👥 Found ${users.length} users:`);

    users.forEach((user, index) => {
      console.log(`${index + 1}. Username: ${user.username}, Email: ${user.email}, Admin: ${user.isAdmin}`);
    });

    // Check if testuser exists
    const testUser = await User.findOne({ username: 'testuser' });
    if (testUser) {
      console.log('\n✅ Test user found:');
      console.log(`Username: ${testUser.username}`);
      console.log(`Email: ${testUser.email}`);
      console.log(`Admin: ${testUser.isAdmin}`);
      console.log(`Has password: ${!!testUser.password}`);
    } else {
      console.log('\n❌ Test user not found');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
  }
}

checkUsers();
