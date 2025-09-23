const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Follow = require('../models/Follow');
const User = require('../models/User');

// @route   POST /api/follows/:userId
// @desc    Follow a user
// @access  Private
router.post('/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    // Check if user exists
    const userToFollow = await User.findById(userId);
    if (!userToFollow) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if already following
    const existingFollow = await Follow.findOne({
      followerId: req.user.id,
      followingId: userId
    });

    if (existingFollow) {
      return res.status(400).json({
        success: false,
        message: 'Already following this user'
      });
    }

    // Create follow relationship
    const follow = new Follow({
      followerId: req.user.id,
      followingId: userId
    });

    await follow.save();

    res.json({
      success: true,
      message: 'User followed successfully'
    });
  } catch (error) {
    console.error('Follow user error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: 'Failed to follow user'
    });
  }
});

// @route   DELETE /api/follows/:userId
// @desc    Unfollow a user
// @access  Private
router.delete('/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    const follow = await Follow.findOneAndDelete({
      followerId: req.user.id,
      followingId: userId
    });

    if (!follow) {
      return res.status(404).json({
        success: false,
        message: 'Follow relationship not found'
      });
    }

    res.json({
      success: true,
      message: 'User unfollowed successfully'
    });
  } catch (error) {
    console.error('Unfollow user error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: 'Failed to unfollow user'
    });
  }
});

// @route   GET /api/follows/followers/:userId
// @desc    Get user's followers
// @access  Public
router.get('/followers/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const skip = (page - 1) * limit;
    const followers = await Follow.find({ followingId: userId })
      .populate('followerId', 'username')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Follow.countDocuments({ followingId: userId });

    res.json({
      success: true,
      data: {
        followers: followers.map(f => ({
          id: f.followerId._id,
          username: f.followerId.username,
          followedAt: f.createdAt
        })),
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: 'Failed to get followers'
    });
  }
});

// @route   GET /api/follows/following/:userId
// @desc    Get users that a user is following
// @access  Public
router.get('/following/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 20 } = req.query;

    const skip = (page - 1) * limit;
    const following = await Follow.find({ followerId: userId })
      .populate('followingId', 'username')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Follow.countDocuments({ followerId: userId });

    res.json({
      success: true,
      data: {
        following: following.map(f => ({
          id: f.followingId._id,
          username: f.followingId.username,
          followedAt: f.createdAt
        })),
        total,
        page: parseInt(page),
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: 'Failed to get following'
    });
  }
});

// @route   GET /api/follows/status/:userId
// @desc    Check if current user is following another user
// @access  Private
router.get('/status/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;

    const follow = await Follow.findOne({
      followerId: req.user.id,
      followingId: userId
    });

    res.json({
      success: true,
      data: {
        isFollowing: !!follow
      }
    });
  } catch (error) {
    console.error('Check follow status error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error',
      message: 'Failed to check follow status'
    });
  }
});

module.exports = router;
