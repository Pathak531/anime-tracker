const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Watchlist = require('../models/Watchlist');
const Show = require('../models/Show');
const User = require('../models/User');
const mongoose = require('mongoose');
const axios = require('axios');

// TMDB API configuration
const TMDB_API_KEY = process.env.TMDB_API_KEY;
const TMDB_BASE_URL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';

// Validate TMDB API key
if (!TMDB_API_KEY) {
  console.error('FATAL ERROR: TMDB_API_KEY is not defined in environment variables. The application cannot start without it.');
  process.exit(1);
}

// Helper function to fetch TMDB details for a show
async function fetchTMDBDetails(show) {
  if (!show.tmdbId || !show.mediaType) {
    console.log(`Skipping TMDB fetch for show without tmdbId or mediaType:`, show.title || 'Unknown');
    return null;
  }

  try {
    console.log(`Fetching TMDB details for ${show.mediaType} ID ${show.tmdbId}...`);

    const response = await axios.get(`${TMDB_BASE_URL}/${show.mediaType}/${show.tmdbId}`, {
      params: {
        api_key: TMDB_API_KEY,
        language: 'en-US'
      },
      timeout: 10000 // 10 second timeout
    });

    const data = response.data;
    console.log(`✅ Successfully fetched TMDB details for: ${data.title || data.name}`);

    return {
      title: data.title || data.name || 'Unknown Title',
      coverImage: data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : null,
      number_of_episodes: data.number_of_episodes || (show.mediaType === 'movie' ? 1 : 0),
      status: data.status || 'Unknown',
      overview: data.overview || '',
      mediaType: data.media_type || show.mediaType,
      release_date: data.release_date || data.first_air_date,
      vote_average: data.vote_average,
      vote_count: data.vote_count,
      genres: data.genres || []
    };
  } catch (error) {
    console.error(`❌ Error fetching TMDB details for show ${show.tmdbId}:`, error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    return null;
  }
}

// @route   POST /api/watchlist
// @desc    Add a show to the user's watchlist
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { showId, status, rating, notes, showData } = req.body;
    const userId = req.user.id;

    // Validate required fields
    if (!showId) {
      return res.status(400).json({
        success: false,
        message: 'showId is required'
      });
    }

    if (!status || !['watching', 'completed', 'on-hold', 'dropped', 'plan-to-watch'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Valid status is required (watching, completed, on-hold, dropped, plan-to-watch)'
      });
    }

    let actualShowId;

    // Handle TMDB ID format (e.g., "tmdb-tv-12345")
    if (typeof showId === 'string' && showId.startsWith('tmdb-')) {
      const parts = showId.split('-');
      if (parts.length >= 3) {
        const mediaType = parts[1];
        const tmdbId = parseInt(parts[2]);

        if (isNaN(tmdbId)) {
          return res.status(400).json({
            success: false,
            message: 'Invalid TMDB ID format'
          });
        }

        // Find or create the Show document
        let show = await Show.findOne({ tmdbId, mediaType });
        if (!show) {
          // Create new Show document
          show = new Show({
            title: showData?.title || 'Unknown Title',
            description: showData?.overview || null,
            coverImage: showData?.imageUrl || null,
            episodes: showData?.totalEpisodes || null,
            duration: showData?.duration || null,
            status: showData?.showStatus || 'ongoing',
            tmdbId,
            mediaType
          });
          await show.save();
        }
        actualShowId = show._id;
      } else {
        return res.status(400).json({
          success: false,
          message: 'Invalid TMDB ID format'
        });
      }
    } else {
      // Assume it's already a MongoDB ObjectId
      actualShowId = showId;
    }

    // Check if the item is already in the watchlist
    const existingItem = await Watchlist.findOne({ userId, showId: actualShowId });
    if (existingItem) {
      return res.status(409).json({
        success: false,
        message: 'Show is already in your watchlist'
      });
    }

    // Create the watchlist item
    const watchlistItem = new Watchlist({
      userId,
      showId: actualShowId,
      status,
      rating: rating || null,
      notes: notes || '',
      progress: {
        episodesWatched: 0,
        currentEpisode: 0,
        totalEpisodes: showData?.totalEpisodes || 0,
        timeWatched: 0
      },
      rewatches: 0,
      isPrivate: false,
      sharedWith: [],
      isPublic: false
    });

    await watchlistItem.save();

    // Populate the show data for the response
    const populatedItem = await Watchlist.findById(watchlistItem._id).populate('showId');

    res.status(201).json({
      success: true,
      data: populatedItem,
      message: 'Show added to watchlist successfully'
    });
  } catch (error) {
    console.error('Error adding to watchlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add show to watchlist',
      error: error.message
    });
  }
});

// @route   GET /api/watchlist
// @desc    Get user's watchlist with pagination
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;
    const { status } = req.query;

    console.log(`Fetching watchlist for user ${userId}, page ${page}, limit ${limit}`);

    const query = { userId };
    if (status && status !== 'all') {
      query.status = status;
    }

    const watchlistItems = await Watchlist.find(query)
      .populate('showId')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalItems = await Watchlist.countDocuments(query);

    console.log(`Found ${watchlistItems.length} watchlist items out of ${totalItems} total`);

    // Enrich watchlist items with TMDB details
    const enrichedItems = await Promise.all(
      watchlistItems.map(async (item) => {
        const itemObj = item.toObject();

        // Defensive check to prevent crash if showId is null/undefined
        if (!item.showId) {
          console.warn(`Watchlist item ${item._id} has a missing or null showId. Skipping.`);
          return { ...itemObj, tmdbDetails: { title: 'Data not available' } };
        }

        console.log(`Processing watchlist item: ${item.showId.title || 'Unknown'} (ID: ${item.showId._id})`);

        // Try to fetch TMDB details
        let tmdbDetails = null;
        if (item.showId?.tmdbId && item.showId?.mediaType) {
          console.log(`Fetching TMDB details for ${item.showId.mediaType} ID ${item.showId.tmdbId}`);
          tmdbDetails = await fetchTMDBDetails(item.showId);
        } else {
          console.log(`No TMDB data available for show: ${item.showId?.title || 'Unknown'}`);
        }

        // Add TMDB details to the item, with fallback to show data
        if (tmdbDetails) {
          itemObj.tmdbDetails = tmdbDetails;
          console.log(`✅ Successfully added TMDB details for: ${tmdbDetails.title}`);
        } else if (item.showId) {
          // Use show data as fallback when TMDB fails
          console.log(`Using fallback show data for: ${item.showId.title}`);
          itemObj.tmdbDetails = {
            title: item.showId.title || 'Unknown Title',
            coverImage: item.showId.coverImage || null,
            number_of_episodes: item.showId.episodes || 0,
            status: item.showId.status || 'Unknown',
            overview: item.showId.description || '',
            mediaType: item.showId.mediaType || 'tv',
            release_date: null,
            vote_average: null,
            vote_count: null,
            genres: []
          };
          console.log(`✅ Successfully added fallback data for: ${itemObj.tmdbDetails.title}`);
        } else {
          // Last resort fallback
          console.log(`No show data available, using minimal fallback`);
          itemObj.tmdbDetails = {
            title: 'Unknown Show',
            coverImage: null,
            number_of_episodes: 0,
            status: 'Unknown',
            overview: '',
            mediaType: 'tv',
            release_date: null,
            vote_average: null,
            vote_count: null,
            genres: []
          };
        }

        return itemObj;
      })
    );

    console.log(`Successfully enriched ${enrichedItems.length} watchlist items`);

    res.json({
      success: true,
      data: enrichedItems,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalItems / limit),
        totalItems,
      },
    });
  } catch (error) {
    console.error('Error fetching watchlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch watchlist',
      error: error.message,
    });
  }
});

// @route   GET /api/watchlist/stats
// @desc    Get watchlist statistics
// @access  Private
router.get('/stats', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const stats = await Watchlist.aggregate([
      { $match: { userId: new mongoose.Types.ObjectId(userId) } },
      {
        $group: {
          _id: null,
          totalShows: { $sum: 1 },
          watching: { $sum: { $cond: [{ $eq: ['$status', 'watching'] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
          planToWatch: { $sum: { $cond: [{ $eq: ['$status', 'plan-to-watch'] }, 1, 0] } },
          onHold: { $sum: { $cond: [{ $eq: ['$status', 'on-hold'] }, 1, 0] } },
          dropped: { $sum: { $cond: [{ $eq: ['$status', 'dropped'] }, 1, 0] } },
          totalEpisodesWatched: { $sum: '$progress.episodesWatched' },
          totalTimeWatched: { $sum: '$progress.timeWatched' },
          averageRating: { $avg: { $cond: [{ $ne: ['$rating', null] }, '$rating', null] } }
        }
      }
    ]);

    const result = stats[0] || {
      totalShows: 0,
      watching: 0,
      completed: 0,
      planToWatch: 0,
      onHold: 0,
      dropped: 0,
      totalEpisodesWatched: 0,
      totalTimeWatched: 0,
      averageRating: null
    };

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('Error fetching watchlist stats:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch watchlist statistics',
      error: error.message
    });
  }
});

// @route   GET /api/watchlist/shared
// @desc    Get watchlist items shared with the current user
// @access  Private
router.get('/shared', auth, async (req, res) => {
  try {
    // Defensive check for user object from auth middleware
    if (!req.user || !req.user.id) {
      console.error('Error in /shared: req.user is not defined. Auth middleware might have failed.');
      return res.status(401).json({ success: false, message: 'Authentication error.' });
    }

    const userId = req.user.id;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    console.log(`Fetching shared watchlist for user: ${userId}, page: ${page}, limit: ${limit}`);

    // Convert userId string to ObjectId for proper MongoDB query
    let userObjectId;
    try {
      userObjectId = new mongoose.Types.ObjectId(userId);
    } catch (objectIdError) {
      console.error(`Failed to create ObjectId from userId ${userId}:`, objectIdError);
      return res.status(400).json({ success: false, message: 'Invalid user ID format' });
    }

    // Use regular query instead of aggregation to avoid ObjectId casting issues
    const sharedItems = await Watchlist.find({ sharedWith: userObjectId })
      .populate('showId', 'title coverImage')
      .populate('userId', 'username')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalItems = await Watchlist.countDocuments({ sharedWith: userObjectId });

    // Transform the data to match expected format
    const transformedItems = sharedItems.map(item => ({
      _id: item._id,
      status: item.status,
      updatedAt: item.updatedAt,
      showId: item.showId ? {
        _id: item.showId._id,
        title: item.showId.title,
        coverImage: item.showId.coverImage
      } : null,
      userId: item.userId ? {
        username: item.userId.username
      } : null
    })).filter(item => item.showId !== null); // Filter out items with missing show data

    console.log(`Found ${transformedItems.length} shared items out of ${totalItems} total`);

    res.json({
      success: true,
      items: transformedItems,
      total: totalItems,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalItems / limit),
        totalItems,
      },
    });
  } catch (error) {
    console.error('Error fetching shared watchlist items:', error);
    console.error('Error stack:', error.stack);
    console.error('Request user:', req.user);
    console.error('Request query:', req.query);
    res.status(500).json({ success: false, message: 'Failed to fetch shared items', error: error.message });
  }
});

// @route   PUT /api/watchlist/:id
// @desc    Update a watchlist item
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const { status, progress, rating, notes } = req.body;
    const userId = req.user.id;

    const watchlistItem = await Watchlist.findOne({ _id: req.params.id, userId });

    if (!watchlistItem) {
      return res.status(404).json({ success: false, message: 'Watchlist item not found' });
    }

    // Update fields if they are provided in the request body
    if (status) watchlistItem.status = status;
    if (rating !== undefined) watchlistItem.rating = rating;
    if (notes !== undefined) watchlistItem.notes = notes;

    // Handle progress updates carefully
    if (progress) {
      if (progress.episodesWatched !== undefined) {
        watchlistItem.progress.episodesWatched = progress.episodesWatched;
      }
      if (progress.timeWatched !== undefined) {
        watchlistItem.progress.timeWatched = progress.timeWatched;
      }
    }

    await watchlistItem.save();

    const populatedItem = await Watchlist.findById(watchlistItem._id).populate('showId');

    // Enrich with TMDB details
    const itemObj = populatedItem.toObject();
    if (populatedItem.showId?.tmdbId && populatedItem.showId?.mediaType) {
      itemObj.tmdbDetails = await fetchTMDBDetails(populatedItem.showId);
    }

    res.json({ success: true, data: itemObj });
  } catch (error) {
    console.error('Error updating watchlist item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update watchlist item',
      error: error.message
    });
  }
});

// @route   DELETE /api/watchlist/:id
// @desc    Delete a show from the user's watchlist
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    const watchlistItem = await Watchlist.findOne({ _id: req.params.id, userId });

    if (!watchlistItem) {
      return res.status(404).json({ success: false, message: 'Watchlist item not found' });
    }

    await Watchlist.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Show removed from watchlist successfully' });
  } catch (error) {
    console.error('Error deleting watchlist item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove show from watchlist',
      error: error.message
    });
  }
});

// @route   POST /api/watchlist/:id/share
// @desc    Share a watchlist item with other users or make it public
// @access  Private
router.post('/:id/share', auth, async (req, res) => {
  try {
    const { userIds, isPublic } = req.body;
    const userId = req.user.id;

    const watchlistItem = await Watchlist.findOne({ _id: req.params.id, userId });

    if (!watchlistItem) {
      return res.status(404).json({ success: false, message: 'Watchlist item not found' });
    }

    // Update sharedWith list if provided
    if (Array.isArray(userIds)) {
      watchlistItem.sharedWith = userIds;
    }

    // Update public status if provided
    if (typeof isPublic === 'boolean') {
      watchlistItem.isPublic = isPublic;
    }

    await watchlistItem.save();

    const populatedItem = await Watchlist.findById(watchlistItem._id).populate('showId');

    // Enrich with TMDB details
    const itemObj = populatedItem.toObject();
    if (populatedItem.showId?.tmdbId && populatedItem.showId?.mediaType) {
      itemObj.tmdbDetails = await fetchTMDBDetails(populatedItem.showId);
    }

    res.json({ success: true, data: itemObj });
  } catch (error) {
    console.error('Error sharing watchlist item:', error);
    res.status(500).json({ success: false, message: 'Failed to share watchlist item', error: error.message });
  }
});

// @route   POST /api/watchlist/check
// @desc    Check if a show is already in the user's watchlist
// @access  Private
router.post('/check', auth, async (req, res) => {
  try {
    const { showId, tmdbId, mediaType } = req.body;
    const userId = req.user.id;

    if (!showId && (!tmdbId || !mediaType)) {
      return res.status(400).json({
        success: false,
        message: 'Either showId or both tmdbId and mediaType must be provided'
      });
    }

    let query = { userId: new mongoose.Types.ObjectId(userId) };

    if (showId) {
      // Check by showId (MongoDB ObjectId)
      query.showId = new mongoose.Types.ObjectId(showId);
    } else {
      // Check by TMDB ID and media type - need to find the Show document first
      const show = await Show.findOne({ tmdbId, mediaType });
      if (show) {
        query.showId = show._id; // This is already an ObjectId
      } else {
        // Show doesn't exist in our database, so it's not in watchlist
        return res.json({ success: true, exists: false });
      }
    }

    const existingItem = await Watchlist.findOne(query);

    res.json({
      success: true,
      exists: !!existingItem,
      item: existingItem ? {
        _id: existingItem._id,
        status: existingItem.status,
        progress: existingItem.progress,
        rating: existingItem.rating
      } : null
    });
  } catch (error) {
    console.error('Error checking watchlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check watchlist status'
    });
  }
});

module.exports = router;
