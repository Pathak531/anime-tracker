const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Discussion = require('../models/Discussion');
const Club = require('../models/Club');

// @route   GET /api/discussions
// @desc    Get recent discussions across all clubs
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { limit = 10 } = req.query;

    const discussions = await Discussion.find({})
      .populate('author', 'username')
      .populate('club', 'name isPrivate members')
      .sort({ isPinned: -1, lastReply: -1 })
      .limit(parseInt(limit))
      .select('-replies -__v');

    // Remove orphaned discussions where club has been deleted
    const existingClubDiscussions = discussions.filter(d => !!d.club);

    // Filter out discussions from private clubs for non-members
    const filteredDiscussions = existingClubDiscussions.filter(discussion => {
      if (!discussion.club.isPrivate) return true;
      if (!req.user) return false;
      return discussion.club.members.some(member =>
        member.user.toString() === req.user.id
      );
    });

    res.json({ discussions: filteredDiscussions });
  } catch (error) {
    console.error('Get discussions error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get discussions'
    });
  }
});

// @route   GET /api/discussions/club/:clubId
// @desc    Get discussions for a specific club
// @access  Private (club members only)
router.get('/club/:clubId', auth, async (req, res) => {
  try {
    const { clubId } = req.params;

    console.log('Fetching discussions for clubId:', clubId);
    console.log('User ID:', req.user?.id);

    // Validate clubId parameter
    if (!clubId) {
      return res.status(400).json({
        error: 'Bad request',
        message: 'Club ID is required'
      });
    }

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(clubId)) {
      return res.status(400).json({
        error: 'Bad request',
        message: 'Invalid club ID format'
      });
    }

    // Validate user authentication
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required'
      });
    }

    const club = await Club.findById(clubId)
      .populate('members.user', 'username');

    if (!club) {
      console.log('Club not found:', clubId);
      return res.status(404).json({
        error: 'Not found',
        message: 'Club not found'
      });
    }

    console.log('Club found:', club.name);
    console.log('Club members count:', club.members.length);

    // Robust membership check
    let isMember = false;
    try {
      isMember = club.isMember(req.user.id);
    } catch (memberError) {
      console.error('Error checking membership:', memberError);
      // Fallback manual membership check
      isMember = club.members.some(member => {
        try {
          const memberUserId = member.user?._id ? member.user._id.toString() : member.user?.toString();
          return memberUserId === req.user.id.toString();
        } catch (err) {
          console.error('Error in manual membership check:', err);
          return false;
        }
      });
    }

    console.log('User is member:', isMember);

    if (!isMember) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You must be a member of this club to view discussions'
      });
    }

    // Find discussions with error handling
    let discussions;
    try {
      discussions = await Discussion.find({ club: clubId })
        .populate('author', 'username')
        .sort({ isPinned: -1, lastReply: -1 })
        .select('-replies -__v');
    } catch (dbError) {
      console.error('Database query error:', dbError);
      return res.status(500).json({
        error: 'Database error',
        message: 'Failed to query discussions'
      });
    }

    console.log('Found discussions count:', discussions.length);

    res.json({ discussions });
  } catch (error) {
    console.error('Get club discussions error:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get club discussions'
    });
  }
});

// @route   POST /api/discussions
// @desc    Create a new discussion
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { title, content, clubId, hasSpoilers = false } = req.body;

    // Validation
    if (!title || !content || !clubId) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Title, content, and club ID are required'
      });
    }

    const club = await Club.findById(clubId);

    if (!club) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Club not found'
      });
    }

    if (!club.isMember(req.user.id)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You must be a member of this club to create discussions'
      });
    }

    // Create discussion
    const discussion = new Discussion({
      title,
      content,
      hasSpoilers,
      author: req.user.id,
      club: clubId
    });

    await discussion.save();

    // Update club's post count and last activity
    club.postCount += 1;
    club.lastActivity = new Date();
    await club.save();

    const populatedDiscussion = await Discussion.findById(discussion._id)
      .populate('author', 'username')
      .populate('club', 'name');

    res.status(201).json({
      message: 'Discussion created successfully',
      discussion: populatedDiscussion
    });
  } catch (error) {
    console.error('Create discussion error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation error',
        message: error.message
      });
    }
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to create discussion'
    });
  }
});

// @route   GET /api/discussions/:id
// @desc    Get discussion details with replies
// @access  Public/Private based on club privacy
router.get('/:id', async (req, res) => {
  try {
    const discussion = await Discussion.findById(req.params.id)
      .populate('author', 'username')
      .populate('club', 'name isPrivate')
      .populate('replies.author', 'username');

    if (!discussion) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Discussion not found'
      });
    }

    // Check if user can access discussion from private club
    if (discussion.club.isPrivate && (!req.user || !discussion.club.members.some(member => {
      const memberUserId = member.user._id ? member.user._id.toString() : member.user.toString();
      return memberUserId === req.user.id;
    }))) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'This discussion is in a private club'
      });
    }

    // Increment view count
    await discussion.incrementViews();

    res.json({ discussion });
  } catch (error) {
    console.error('Get discussion error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get discussion'
    });
  }
});

// @route   POST /api/discussions/:id/reply
// @desc    Add reply to discussion
// @access  Private
router.post('/:id/reply', auth, async (req, res) => {
  try {
    const { content, hasSpoilers = false } = req.body;

    if (!content) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Reply content is required'
      });
    }

    const discussion = await Discussion.findById(req.params.id)
      .populate('club', 'isPrivate members');

    if (!discussion) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Discussion not found'
      });
    }

    // Check if user is a member of the club
    const isMember = discussion.club.members.some(member => {
      const memberUserId = member.user._id ? member.user._id.toString() : member.user.toString();
      return memberUserId === req.user.id;
    });

    if (!isMember) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You must be a member of this club to reply'
      });
    }

    if (discussion.isLocked) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'This discussion is locked'
      });
    }

    await discussion.addReply(req.user.id, content, hasSpoilers);

    // Update club's last activity
    await Club.findByIdAndUpdate(discussion.club._id, {
      lastActivity: new Date()
    });

    const updatedDiscussion = await Discussion.findById(req.params.id)
      .populate('author', 'username')
      .populate('club', 'name')
      .populate('replies.author', 'username');

    res.json({
      message: 'Reply added successfully',
      discussion: updatedDiscussion
    });
  } catch (error) {
    console.error('Add reply error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation error',
        message: error.message
      });
    }
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to add reply'
    });
  }
});

// @route   PUT /api/discussions/:id/pin
// @desc    Pin/unpin discussion (moderators and above only)
// @access  Private
router.put('/:id/pin', auth, async (req, res) => {
  try {
    const { pinned } = req.body;

    const discussion = await Discussion.findById(req.params.id)
      .populate('club', 'members');

    if (!discussion) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Discussion not found'
      });
    }

    // Check if user is a member of the club
    const member = discussion.club.members.find(member => {
      const memberUserId = member.user._id ? member.user._id.toString() : member.user.toString();
      return memberUserId === req.user.id;
    });

    if (!member) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You must be a member of this club to manage discussions'
      });
    }

    // Check if user has sufficient permissions (moderator, admin, or owner)
    if (!['moderator', 'admin', 'owner'].includes(member.role)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Insufficient permissions to manage discussions'
      });
    }

    discussion.isPinned = pinned;
    await discussion.save();

    res.json({
      message: `Discussion ${pinned ? 'pinned' : 'unpinned'} successfully`,
      discussion
    });
  } catch (error) {
    console.error('Pin discussion error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to update discussion'
    });
  }
});

module.exports = router;
