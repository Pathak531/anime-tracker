// @route   POST /api/watchlist/check
// @desc    Check if a show is already in the user's watchlist
// @access  Private
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Show = require('../models/Show');
const Watchlist = require('../models/Watchlist');
const mongoose = require('mongoose');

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
