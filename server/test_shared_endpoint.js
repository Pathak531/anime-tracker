const mongoose = require('mongoose');
const Watchlist = require('./src/models/Watchlist');
require('dotenv').config({ path: './env.local' });

async function testSharedEndpoint() {
  try {
    console.log('Testing shared endpoint...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anime-tracker');
    console.log('Connected to MongoDB');

    const count = await Watchlist.countDocuments();
    console.log('Total watchlist items:', count);

    const sharedCount = await Watchlist.countDocuments({ sharedWith: { $exists: true, $ne: [] } });
    console.log('Items with sharedWith:', sharedCount);

    const sampleShared = await Watchlist.find({ sharedWith: { $exists: true, $ne: [] } }).limit(5);
    console.log('Sample shared items:', sampleShared.length);

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
  }
}

testSharedEndpoint();
