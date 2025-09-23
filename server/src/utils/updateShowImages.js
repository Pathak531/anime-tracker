require('dotenv').config({ path: './env.local' });
const mongoose = require('mongoose');
const Show = require('../models/Show');
const axios = require('axios');

const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';

async function updateShowImages() {
  try {
    console.log('Connecting to database...');
    await mongoose.connect(process.env.MONGODB_URI);

    console.log('Finding shows with missing metadata...');
    const showsToUpdate = await Show.find({
      $or: [
        { title: 'Unknown Show' },
        { coverImage: { $in: [null, ''] } },
        { episodes: { $in: [null, 0] } },
        { duration: { $in: [null, 0] } }
      ],
      tmdbId: { $exists: true },
      mediaType: { $exists: true }
    });

    console.log(`Found ${showsToUpdate.length} shows to update`);

    for (const show of showsToUpdate) {
      try {
        console.log(`Updating ${show.title} (${show.mediaType}/${show.tmdbId})...`);

        const response = await axios.get(`${TMDB_BASE_URL}/${show.mediaType}/${show.tmdbId}`, {
          params: {
            api_key: TMDB_API_KEY,
            language: 'en-US'
          }
        });

        const data = response.data;

        const title = data.title || data.name;
        const coverImage = data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : null;
        const episodes = show.mediaType === 'tv' ? data.number_of_episodes : null;
        const duration = show.mediaType === 'movie' ? data.runtime : (data.episode_run_time && data.episode_run_time[0]);
        let showStatus = 'ongoing';
        if (data.status) {
          const tmdbStatus = data.status.toLowerCase();
          if (tmdbStatus === 'ended' || tmdbStatus === 'canceled' || tmdbStatus === 'cancelled') {
            showStatus = tmdbStatus === 'ended' ? 'completed' : 'cancelled';
          } else if (tmdbStatus === 'returning series') {
            showStatus = 'ongoing';
          } else if (tmdbStatus === 'in production') {
            showStatus = 'ongoing';
          }
        }

        let updated = false;
        if (title && title !== 'Unknown Show') {
          show.title = title;
          updated = true;
        }
        if (coverImage) {
          show.coverImage = coverImage;
          updated = true;
        }
        if (episodes !== null) {
          show.episodes = episodes;
          updated = true;
        }
        if (duration !== null) {
          show.duration = duration;
          updated = true;
        }
        show.status = showStatus;
        updated = true;

        if (updated) {
          await show.save();
          console.log(`✓ Updated ${show.title}`);
        } else {
          console.log(`✗ No updates needed for ${show.title}`);
        }

        // Add delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));

      } catch (error) {
        console.error(`✗ Failed to update ${show.title}:`, error.message);
      }
    }

    console.log('Update complete');
    process.exit(0);

  } catch (error) {
    console.error('Script error:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  updateShowImages();
}

module.exports = updateShowImages;
