require('dotenv').config({ path: './env.local' });
const mongoose = require('mongoose');
const User = require('./src/models/User');

async function makeAdmin(username) {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/anime-tracker');

    const user = await User.findOne({ username });
    if (!user) {
      console.log(`User ${username} not found`);
      return;
    }

    user.isAdmin = true;
    await user.save();

    console.log(`User ${username} is now an admin`);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await mongoose.disconnect();
  }
}

// Usage: node make-admin.js <username>
const username = process.argv[2];
if (!username) {
  console.log('Usage: node make-admin.js <username>');
  process.exit(1);
}

makeAdmin(username);
