const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('./src/models/User');
const Watchlist = require('./src/models/Watchlist');
require('dotenv').config({ path: './env.local' });

async function testSharedWithAuth() {
  try {
    console.log('Testing shared endpoint with authentication...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anime-tracker');
    console.log('Connected to MongoDB');

    // Get the test user
    const user = await User.findOne({ username: 'aemicolan' });
    if (!user) {
      console.log('Test user not found');
      return;
    }

    // Create a JWT token
    const token = jwt.sign(
      { id: user._id, username: user.username },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '1h' }
    );

    console.log('Generated JWT token for user:', user.username);

    // Test the shared endpoint with axios
    const axios = require('axios');
    const response = await axios.get('http://localhost:4000/api/watchlist/shared', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('✅ Shared endpoint response:');
    console.log('Success:', response.data.success);
    console.log('Items count:', response.data.items?.length || 0);
    console.log('Total:', response.data.total);

    if (response.data.items && response.data.items.length > 0) {
      console.log('Sample item:', JSON.stringify(response.data.items[0], null, 2));
    }

    await mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testSharedWithAuth();
