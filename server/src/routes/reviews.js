const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Review = require('../models/Review');
const Show = require('../models/Show');
const axios = require('axios');

// @route   GET /api/reviews/show/:showId
// @desc    Get reviews for a specific show
// @access  Public
router.get('/show/:showId', async (req, res) => {
  try {
    const { showId: tmdbShowId } = req.params;

    // The showId from the frontend is in the format "tmdb-movie-12345" or "tmdb-tv-12345"
    let tmdbId, mediaType;
    if (tmdbShowId.startsWith('tmdb-')) {
      const parts = tmdbShowId.split('-');
      if (parts.length >= 3) {
        mediaType = parts[1];
        tmdbId = parseInt(parts[2]);
      }
    }

    if (!tmdbId || !mediaType) {
      return res.status(400).json({ success: false, message: 'Invalid show ID format' });
    }

    // Find the local show document using the TMDB ID
    const localShow = await Show.findOne({ tmdbId, mediaType });
    if (!localShow) {
      return res.json({ success: true, data: [] }); // No show, so no reviews
    }

    const reviews = await Review.find({ showId: localShow._id })
      .populate('userId', 'username')
      .populate('showId', 'title')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: reviews
    });
  } catch (error) {
    console.error('Get show reviews error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: 'Failed to get show reviews'
    });
  }
});

// @route   POST /api/reviews
// @desc    Create a new review
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { showId, rating, comment, showData } = req.body;
    const userId = req.user.id;

    if (!showId || !showData || !showData.tmdbId || !showData.mediaType) {
      return res.status(400).json({
        success: false,
        message: 'Show ID and show data are required'
      });
    }

    const tmdbId = parseInt(showData.tmdbId);
    const mediaType = showData.mediaType;

    if (isNaN(tmdbId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid TMDB ID'
      });
    }

    if (!rating || typeof rating !== 'number' || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be a number between 1 and 5'
      });
    }

    if (!comment || typeof comment !== 'string' || comment.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Comment is required'
      });
    }

    // Find or create the Show document
    let localShow = await Show.findOne({ tmdbId, mediaType });

    if (!localShow) {
      // Fetch from TMDB if not found locally
      try {
        const TMDB_API_KEY = process.env.TMDB_API_KEY;
        const TMDB_BASE_URL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';

        const response = await axios.get(`${TMDB_BASE_URL}/${mediaType}/${tmdbId}`, {
          params: {
            api_key: TMDB_API_KEY,
            language: 'en-US'
          }
        });
        const tmdbData = response.data;

        const title = tmdbData.title || tmdbData.name;
        if (!title) {
          return res.status(500).json({
            success: false,
            message: 'Invalid show data received from TMDB.'
          });
        }

        const coverImage = tmdbData.poster_path ? `https://image.tmdb.org/t/p/w500${tmdbData.poster_path}` : null;
        const episodes = mediaType === 'tv' ? tmdbData.number_of_episodes : null;
        const duration = mediaType === 'movie' ? tmdbData.runtime : (tmdbData.episode_run_time && tmdbData.episode_run_time[0]);
        let showStatus = 'ongoing';
        if (tmdbData.status) {
          const tmdbStatus = tmdbData.status.toLowerCase();
          if (tmdbStatus === 'ended' || tmdbStatus === 'canceled' || tmdbStatus === 'cancelled' || tmdbStatus === 'released') {
            showStatus = (tmdbStatus === 'ended' || tmdbStatus === 'released') ? 'completed' : 'cancelled';
          } else if (tmdbStatus === 'returning series') {
            showStatus = 'ongoing';
          }
        }

        localShow = new Show({
          tmdbId,
          mediaType,
          title,
          coverImage,
          episodes,
          duration,
          status: showStatus,
          description: tmdbData.overview,
          genre: tmdbData.genres?.map(g => g.name) || [],
          releaseYear: tmdbData.release_date ? new Date(tmdbData.release_date).getFullYear() : (tmdbData.first_air_date ? new Date(tmdbData.first_air_date).getFullYear() : null),
        });
        await localShow.save();
      } catch (tmdbError) {
        console.error('Failed to fetch show from TMDB for review:', tmdbError.message);
        return res.status(500).json({ success: false, message: 'Could not retrieve show details to post review.' });
      }
    }

    // Check if user already reviewed this show
    const existingReview = await Review.findOne({ showId: localShow._id, userId });
    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this show.'
      });
    }

    const newReview = new Review({
      showId: localShow._id, // This now correctly references the Show model's ObjectId
      userId,
      rating,
      comment
    });

    await newReview.save();

    const populatedReview = await Review.findById(newReview._id)
      .populate('userId', 'username')
      .populate('showId');

    res.status(201).json({
      success: true,
      data: populatedReview
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: 'Failed to create review'
    });
  }
});

// @route   PUT /api/reviews/:id
// @desc    Update a review
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user.id;

    const review = await Review.findOne({ _id: id, userId });
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    if (rating !== undefined) review.rating = rating;
    if (comment !== undefined) review.comment = comment;
    review.updatedAt = new Date();

    await review.save();

    res.json({
      success: true,
      data: review
    });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: 'Failed to update review'
    });
  }
});

// @route   DELETE /api/reviews/:id
// @desc    Delete a review
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const review = await Review.findOne({ _id: id, userId });
    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    await Review.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Review deleted successfully'
    });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: 'Failed to delete review'
    });
  }
});

module.exports = router;
