const mongoose = require('mongoose');
const Watchlist = require('./src/models/Watchlist');
const Show = require('./src/models/Show');
const User = require('./src/models/User');
require('dotenv').config({ path: './env.local' });

async function debugSharedData() {
  try {
    console.log('Debugging shared data...');
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anime-tracker');
    console.log('Connected to MongoDB');

    // Find all items with sharedWith data
    const sharedItems = await Watchlist.find({ sharedWith: { $exists: true, $ne: [] } })
      .populate('showId', 'title')
      .populate('userId', 'username');

    console.log(`Found ${sharedItems.length} items with sharedWith data:`);

    sharedItems.forEach((item, index) => {
      console.log(`\nItem ${index + 1}:`);
      console.log(`  _id: ${item._id}`);
      console.log(`  userId: ${item.userId?.username || 'Unknown'}`);
      console.log(`  showId: ${item.showId?.title || 'Unknown'}`);
      console.log(`  sharedWith:`, item.sharedWith);
      console.log(`  sharedWith types:`, item.sharedWith.map(id => typeof id));
      console.log(`  sharedWith values:`, item.sharedWith.map(id => id.toString()));
    });

    // Check if there are any invalid ObjectIds in sharedWith
    const allSharedItems = await Watchlist.find({ sharedWith: { $exists: true } });
    console.log(`\nTotal items with sharedWith field: ${allSharedItems.length}`);

    for (const item of allSharedItems) {
      for (const sharedId of item.sharedWith) {
        if (typeof sharedId === 'string' && sharedId === 'shared') {
          console.log(`❌ Found invalid 'shared' string in item ${item._id}`);
        }
      }
    }

    await mongoose.connection.close();
  } catch (error) {
    console.error('Error:', error);
  }
}

debugSharedData();
