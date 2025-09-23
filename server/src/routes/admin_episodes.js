const express = require('express');
const router = express.Router();
const adminAuth = require('../middleware/adminAuth');
const Episode = require('../models/Episode');
const Season = require('../models/Season');
const Show = require('../models/Show');

// @route   GET /api/admin/episodes/:seasonId
// @desc    Get all episodes for a season
// @access  Admin only
router.get('/:seasonId', adminAuth, async (req, res) => {
  try {
    const episodes = await Episode.find({ season: req.params.seasonId })
      .sort({ episodeNumber: 1 })
      .select('episodeNumber title description airDate duration thumbnailImage isSpecial createdAt');

    res.json({
      episodes
    });
  } catch (error) {
    console.error('Get episodes error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get episodes'
    });
  }
});

// @route   POST /api/admin/episodes
// @desc    Add new episode
// @access  Admin only
router.post('/', adminAuth, async (req, res) => {
  try {
    const { seasonId, episodeNumber, title, description, airDate, duration, thumbnailImage, isSpecial } = req.body;

    // Check if season exists
    const season = await Season.findById(seasonId);
    if (!season) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Season not found'
      });
    }

    // Check if episode number already exists for this season
    const existingEpisode = await Episode.findOne({ season: seasonId, episodeNumber });
    if (existingEpisode) {
      return res.status(400).json({
        error: 'Bad request',
        message: 'Episode number already exists for this season'
      });
    }

    const newEpisode = new Episode({
      show: season.show,
      season: seasonId,
      episodeNumber: parseInt(episodeNumber),
      title,
      description,
      airDate: airDate ? new Date(airDate) : null,
      duration: duration ? parseInt(duration) : null,
      thumbnailImage,
      isSpecial: isSpecial || false
    });

    await newEpisode.save();

    // Update season's episode count
    await Season.findByIdAndUpdate(seasonId, { $inc: { episodeCount: 1 } });

    res.status(201).json({
      message: 'Episode added successfully',
      episode: newEpisode
    });
  } catch (error) {
    console.error('Add episode error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to add episode'
    });
  }
});

// @route   PUT /api/admin/episodes/:id
// @desc    Update episode
// @access  Admin only
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { episodeNumber, title, description, airDate, duration, thumbnailImage, isSpecial } = req.body;

    const episode = await Episode.findById(req.params.id);

    if (!episode) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Episode not found'
      });
    }

    // Update fields
    if (episodeNumber !== undefined) episode.episodeNumber = parseInt(episodeNumber);
    if (title !== undefined) episode.title = title;
    if (description !== undefined) episode.description = description;
    if (airDate !== undefined) episode.airDate = airDate ? new Date(airDate) : null;
    if (duration !== undefined) episode.duration = duration ? parseInt(duration) : null;
    if (thumbnailImage !== undefined) episode.thumbnailImage = thumbnailImage;
    if (isSpecial !== undefined) episode.isSpecial = isSpecial;

    await episode.save();

    res.json({
      message: 'Episode updated successfully',
      episode
    });
  } catch (error) {
    console.error('Update episode error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to update episode'
    });
  }
});

// @route   DELETE /api/admin/episodes/:id
// @desc    Delete episode
// @access  Admin only
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const episode = await Episode.findById(req.params.id);

    if (!episode) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Episode not found'
      });
    }

    // Update season's episode count
    await Season.findByIdAndUpdate(episode.season, { $inc: { episodeCount: -1 } });

    // Delete the episode
    await Episode.findByIdAndDelete(req.params.id);

    res.json({
      message: 'Episode deleted successfully'
    });
  } catch (error) {
    console.error('Delete episode error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to delete episode'
    });
  }
});

// @route   POST /api/admin/episodes/bulk
// @desc    Bulk import episodes from CSV/Excel
// @access  Admin only
router.post('/bulk', adminAuth, async (req, res) => {
  try {
    const { seasonId, episodes } = req.body;

    // Check if season exists
    const season = await Season.findById(seasonId);
    if (!season) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Season not found'
      });
    }

    const createdEpisodes = [];
    const errors = [];

    for (const episodeData of episodes) {
      try {
        // Check if episode number already exists
        const existingEpisode = await Episode.findOne({
          season: seasonId,
          episodeNumber: episodeData.episodeNumber
        });

        if (existingEpisode) {
          errors.push(`Episode ${episodeData.episodeNumber} already exists`);
          continue;
        }

        const newEpisode = new Episode({
          show: season.show,
          season: seasonId,
          episodeNumber: parseInt(episodeData.episodeNumber),
          title: episodeData.title,
          description: episodeData.description || null,
          airDate: episodeData.airDate ? new Date(episodeData.airDate) : null,
          duration: episodeData.duration ? parseInt(episodeData.duration) : null,
          thumbnailImage: episodeData.thumbnailImage || null,
          isSpecial: episodeData.isSpecial || false
        });

        await newEpisode.save();
        createdEpisodes.push(newEpisode);
      } catch (err) {
        errors.push(`Failed to create episode ${episodeData.episodeNumber}: ${err.message}`);
      }
    }

    // Update season's episode count
    if (createdEpisodes.length > 0) {
      await Season.findByIdAndUpdate(seasonId, { $inc: { episodeCount: createdEpisodes.length } });
    }

    res.json({
      message: `Successfully imported ${createdEpisodes.length} episodes`,
      created: createdEpisodes.length,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (error) {
    console.error('Bulk import episodes error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to bulk import episodes'
    });
  }
});

module.exports = router;
