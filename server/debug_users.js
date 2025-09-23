const mongoose = require('mongoose');
const User = require('./src/models/User');

async function debugUsers() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/anime-tracker');
    console.log('Connected to database');

    // Find all users
    const users = await User.find({}).select('-password');
    console.log('Found users:', users.length);

    users.forEach((user, index) => {
      console.log(`User ${index + 1}:`, {
        id: user._id,
        username: user.username,
        email: user.email,
        isAdmin: user.isAdmin,
        createdAt: user.createdAt
      });
    });

    // Check if Admin user exists
    const adminUser = await User.findOne({ username: 'Admin' });
    if (adminUser) {
      console.log('\n✅ Admin user found:', {
        id: adminUser._id,
        username: adminUser.username,
        email: adminUser.email,
        isAdmin: adminUser.isAdmin
      });
    } else {
      console.log('\n❌ Admin user not found');
    }

  } catch (error) {
    console.error('❌ Debug error:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

debugUsers();
