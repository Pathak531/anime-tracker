const mongoose = require('mongoose');
const Watchlist = require('./src/models/Watchlist');
const User = require('./src/models/User');
const Show = require('./src/models/Show');
require('dotenv').config({ path: './env.local' });

async function addSampleWatchlist() {
  try {
    console.log('🔧 Adding Sample Watchlist Items for Admin...\n');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anime-tracker');
    console.log('✅ Connected to MongoDB');

    // Find the admin user
    const adminUser = await User.findOne({ username: 'Admin' });
    if (!adminUser) {
      console.log('❌ Admin user not found');
      return;
    }

    console.log(`👤 Found Admin user: ${adminUser.username}`);

    // Create some sample shows if none exist
    let shows = await Show.find({}).limit(5);
    if (shows.length === 0) {
      console.log('📺 Creating sample shows...');
      const sampleShows = [
        {
          title: 'Attack on Titan',
          description: 'Humanity fights for survival against giant humanoid Titans threatening to destroy the human race.',
          genre: ['Action', 'Drama', 'Fantasy'],
          releaseYear: 2013,
          coverImage: 'https://image.tmdb.org/t/p/w500/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg',
          episodes: 87,
          duration: 24,
          status: 'completed',
          tmdbId: 1429,
          mediaType: 'tv'
        },
        {
          title: 'Death Note',
          description: 'A high school student discovers a supernatural notebook that allows him to kill anyone by writing the victim\'s name.',
          genre: ['Thriller', 'Psychological', 'Supernatural'],
          releaseYear: 2006,
          coverImage: 'https://image.tmdb.org/t/p/w500/iZf0KyrE25z1sage4SYFLCCrMi9.jpg',
          episodes: 37,
          duration: 23,
          status: 'completed',
          tmdbId: 1399,
          mediaType: 'tv'
        },
        {
          title: 'Your Name',
          description: 'Two teenagers share a profound, magical connection upon discovering they are swapping bodies.',
          genre: ['Romance', 'Animation', 'Drama'],
          releaseYear: 2016,
          coverImage: 'https://image.tmdb.org/t/p/w500/q719jXXEzOoYaps6babgKnONONX.jpg',
          episodes: 1,
          duration: 106,
          status: 'completed',
          tmdbId: 372058,
          mediaType: 'movie'
        }
      ];

      for (const showData of sampleShows) {
        const show = new Show(showData);
        await show.save();
        shows.push(show);
      }
      console.log(`✅ Created ${shows.length} sample shows`);
    }

    // Add watchlist items for admin
    const statuses = ['watching', 'completed', 'plan-to-watch'];
    let addedCount = 0;

    for (let i = 0; i < shows.length; i++) {
      const show = shows[i];
      const status = statuses[i % statuses.length];

      // Check if already exists
      const existing = await Watchlist.findOne({ userId: adminUser._id, showId: show._id });
      if (existing) {
        console.log(`⚠️  Watchlist item already exists for ${show.title}`);
        continue;
      }

      const watchlistItem = new Watchlist({
        userId: adminUser._id,
        showId: show._id,
        status: status,
        progress: {
          episodesWatched: status === 'completed' ? show.episodes : Math.floor(Math.random() * show.episodes),
          currentEpisode: status === 'completed' ? show.episodes : Math.floor(Math.random() * show.episodes),
          totalEpisodes: show.episodes,
          timeWatched: status === 'completed' ? show.episodes * (show.duration || 24) : Math.floor(Math.random() * show.episodes * (show.duration || 24))
        },
        rating: status === 'completed' ? Math.floor(Math.random() * 3) + 8 : undefined, // 8-10 for completed shows
        startDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        finishDate: status === 'completed' ? new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000) : undefined
      });

      await watchlistItem.save();
      addedCount++;
      console.log(`✅ Added "${show.title}" to watchlist (${status})`);
    }

    console.log(`\n🎉 Successfully added ${addedCount} watchlist items for Admin user!`);
    console.log('📊 Admin user should now have watchlist items to display.');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.connection.close();
  }
}

addSampleWatchlist();
