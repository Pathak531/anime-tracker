const mongoose = require('mongoose');
const Watchlist = require('./src/models/Watchlist');
const Show = require('./src/models/Show');
const User = require('./src/models/User');
require('dotenv').config({ path: './env.local' });

async function testWatchlist() {
  try {
    console.log('🔍 Testing Watchlist System...\n');

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/anime-tracker');
    console.log('✅ Connected to MongoDB');

    // Check if there are any users
    const userCount = await User.countDocuments();
    console.log(`👥 Total users in database: ${userCount}`);

    if (userCount === 0) {
      console.log('❌ No users found. Creating a test user...');
      const testUser = new User({
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      });
      await testUser.save();
      console.log('✅ Created test user');
    }

    // Check if there are any shows
    const showCount = await Show.countDocuments();
    console.log(`🎬 Total shows in database: ${showCount}`);

    if (showCount === 0) {
      console.log('❌ No shows found. Creating sample shows...');

      const sampleShows = [
        {
          title: 'Attack on Titan',
          description: 'Humanity fights for survival against giant humanoid Titans.',
          coverImage: 'https://image.tmdb.org/t/p/w500/hTP1DtLGFamjfu8WqjnuQdP1n4i.jpg',
          episodes: 87,
          duration: 24,
          status: 'completed',
          tmdbId: 1429,
          mediaType: 'tv'
        },
        {
          title: 'Death Note',
          description: 'A high school student discovers a supernatural notebook.',
          coverImage: 'https://image.tmdb.org/t/p/w500/2ZfRh3v4n2O1oN7oSIk8g7p6l2.jpg',
          episodes: 37,
          duration: 23,
          status: 'completed',
          tmdbId: 1399,
          mediaType: 'tv'
        },
        {
          title: 'One Piece',
          description: 'Follow Monkey D. Luffy on his quest to become the Pirate King.',
          coverImage: 'https://image.tmdb.org/t/p/w500/7l5vAOUUp9xckbTibtsO7WNN7tJ.jpg',
          episodes: 1000,
          duration: 24,
          status: 'ongoing',
          tmdbId: 37854,
          mediaType: 'tv'
        }
      ];

      await Show.insertMany(sampleShows);
      console.log('✅ Created sample shows');
    }

    // Check watchlist entries
    const watchlistCount = await Watchlist.countDocuments();
    console.log(`📝 Total watchlist entries: ${watchlistCount}`);

    if (watchlistCount === 0) {
      console.log('❌ No watchlist entries found. Creating sample entries...');

      const testUser = await User.findOne({ username: 'testuser' });
      const shows = await Show.find();

      if (testUser && shows.length > 0) {
        const sampleWatchlistEntries = shows.map((show, index) => ({
          userId: testUser._id,
          showId: show._id,
          status: ['watching', 'completed', 'plan-to-watch'][index % 3],
          progress: {
            episodesWatched: Math.floor(Math.random() * show.episodes),
            currentEpisode: Math.floor(Math.random() * show.episodes),
            totalEpisodes: show.episodes,
            timeWatched: Math.floor(Math.random() * 1000)
          },
          rating: Math.floor(Math.random() * 10) + 1,
          notes: `Sample notes for ${show.title}`,
          rewatches: Math.floor(Math.random() * 3)
        }));

        await Watchlist.insertMany(sampleWatchlistEntries);
        console.log('✅ Created sample watchlist entries');
      }
    }

    // Test TMDB API
    console.log('\n🌐 Testing TMDB API...');
    const axios = require('axios');
    const TMDB_API_KEY = process.env.TMDB_API_KEY;

    if (!TMDB_API_KEY) {
      console.log('❌ TMDB_API_KEY not found in environment variables');
    } else {
      try {
        const response = await axios.get(`https://api.themoviedb.org/3/tv/1399`, {
          params: { api_key: TMDB_API_KEY }
        });
        console.log('✅ TMDB API is working');
        console.log(`📊 Sample show: ${response.data.name}`);
      } catch (error) {
        console.log('❌ TMDB API error:', error.response?.status, error.response?.data?.status_message);
      }
    }

    console.log('\n🎉 Watchlist test completed!');
    console.log('💡 You can now test the watchlist at: http://localhost:3000/watchlist');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.connection.close();
  }
}

testWatchlist();
