const express = require('express');
const router = express.Router();
const adminAuth = require('../middleware/adminAuth');
const Season = require('../models/Season');
const Show = require('../models/Show');
const Episode = require('../models/Episode');

// @route   GET /api/admin/seasons/:showId
// @desc    Get all seasons for a show
// @access  Admin only
router.get('/:showId', adminAuth, async (req, res) => {
  try {
    const seasons = await Season.find({ show: req.params.showId })
      .sort({ seasonNumber: 1 })
      .select('seasonNumber title episodeCount releaseDate description posterImage createdAt');

    res.json({
      seasons
    });
  } catch (error) {
    console.error('Get seasons error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get seasons'
    });
  }
});

// @route   POST /api/admin/seasons
// @desc    Add new season
// @access  Admin only
router.post('/', adminAuth, async (req, res) => {
  try {
    const { showId, seasonNumber, title, releaseDate, description, posterImage } = req.body;

    // Check if show exists
    const show = await Show.findById(showId);
    if (!show) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Show not found'
      });
    }

    // Check if season number already exists for this show
    const existingSeason = await Season.findOne({ show: showId, seasonNumber });
    if (existingSeason) {
      return res.status(400).json({
        error: 'Bad request',
        message: 'Season number already exists for this show'
      });
    }

    const newSeason = new Season({
      show: showId,
      seasonNumber: parseInt(seasonNumber),
      title,
      releaseDate: releaseDate ? new Date(releaseDate) : null,
      description,
      posterImage
    });

    await newSeason.save();

    res.status(201).json({
      message: 'Season added successfully',
      season: newSeason
    });
  } catch (error) {
    console.error('Add season error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to add season'
    });
  }
});

// @route   PUT /api/admin/seasons/:id
// @desc    Update season
// @access  Admin only
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { seasonNumber, title, releaseDate, description, posterImage } = req.body;

    const season = await Season.findById(req.params.id);

    if (!season) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Season not found'
      });
    }

    // Update fields
    if (seasonNumber !== undefined) season.seasonNumber = parseInt(seasonNumber);
    if (title !== undefined) season.title = title;
    if (releaseDate !== undefined) season.releaseDate = releaseDate ? new Date(releaseDate) : null;
    if (description !== undefined) season.description = description;
    if (posterImage !== undefined) season.posterImage = posterImage;

    await season.save();

    res.json({
      message: 'Season updated successfully',
      season
    });
  } catch (error) {
    console.error('Update season error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to update season'
    });
  }
});

// @route   DELETE /api/admin/seasons/:id
// @desc    Delete season
// @access  Admin only
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const season = await Season.findById(req.params.id);

    if (!season) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Season not found'
      });
    }

    // Delete all episodes in this season
    await Episode.deleteMany({ season: req.params.id });

    // Delete the season
    await Season.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Season and its episodes deleted successfully'
    });
  } catch (error) {
    console.error('Delete season error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to delete season'
    });
  }
});

module.exports = router;
