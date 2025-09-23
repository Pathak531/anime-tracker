const mongoose = require('mongoose');
const Watchlist = require('./src/models/Watchlist');
const User = require('./src/models/User');
const Show = require('./src/models/Show');
require('dotenv').config({ path: './env.local' });

async function checkWatchlistData() {
  try {
    console.log('🔍 Checking Watchlist Data...\n');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anime-tracker');
    console.log('✅ Connected to MongoDB');

    // Get all watchlist items
    const watchlistItems = await Watchlist.find({})
      .populate('userId', 'username')
      .populate('showId', 'title coverImage tmdbId mediaType')
      .limit(10);

    console.log(`📊 Found ${watchlistItems.length} watchlist items:`);

    if (watchlistItems.length === 0) {
      console.log('❌ No watchlist items found in database');
      return;
    }

    watchlistItems.forEach((item, index) => {
      console.log(`${index + 1}. User: ${item.userId?.username || 'Unknown'}`);
      console.log(`   Show: ${item.showId?.title || 'Unknown'}`);
      console.log(`   TMDB ID: ${item.showId?.tmdbId || 'None'}`);
      console.log(`   Media Type: ${item.showId?.mediaType || 'None'}`);
      console.log(`   Status: ${item.status}`);
      console.log(`   Progress: ${item.progress?.episodesWatched || 0}/${item.progress?.totalEpisodes || 0}`);
      console.log('   ---');
    });

    // Check specifically for Admin user
    const adminUser = await User.findOne({ username: 'Admin' });
    if (adminUser) {
      const adminWatchlist = await Watchlist.find({ userId: adminUser._id })
        .populate('showId', 'title coverImage tmdbId mediaType');

      console.log(`\n👤 Admin user watchlist (${adminWatchlist.length} items):`);
      if (adminWatchlist.length === 0) {
        console.log('❌ Admin user has no watchlist items');
      } else {
        adminWatchlist.forEach((item, index) => {
          console.log(`${index + 1}. ${item.showId?.title || 'Unknown Title'}`);
          console.log(`   TMDB ID: ${item.showId?.tmdbId || 'None'}`);
          console.log(`   Media Type: ${item.showId?.mediaType || 'None'}`);
        });
      }
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
  }
}

checkWatchlistData();
