const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Club = require('../models/Club');
const User = require('../models/User');
const Discussion = require('../models/Discussion');
const Poll = require('../models/Poll');

// Normalize Google Drive links to direct-view URLs
function normalizeGoogleImageLink(url) {
  try {
    if (!url || typeof url !== 'string') return url;
    const trimmed = url.trim();
    // Google Drive: /file/d/{id}/view or /uc?id={id} or open?id={id}
    const fileMatch = trimmed.match(/https?:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (fileMatch) {
      const id = fileMatch[1];
      return `https://drive.google.com/uc?export=view&id=${id}`;
    }
    const openMatch = trimmed.match(/https?:\/\/drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/);
    if (openMatch) {
      const id = openMatch[1];
      return `https://drive.google.com/uc?export=view&id=${id}`;
    }
    const ucMatch = trimmed.match(/https?:\/\/drive\.google\.com\/uc\?id=([a-zA-Z0-9_-]+)/);
    if (ucMatch) {
      const id = ucMatch[1];
      return `https://drive.google.com/uc?export=view&id=${id}`;
    }
    // Already a direct Googleusercontent link or other http(s)
    return trimmed;
  } catch (e) {
    return url;
  }
}

// @route   GET /api/clubs
// @desc    Get all clubs with filtering and search
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { search, category, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    // Add search filter
    if (search) {
      query.$text = { $search: search };
    }

    // Add category filter
    if (category && category !== 'all') {
      query.category = category;
    }

    // Only show public clubs for non-authenticated users
    if (!req.user) {
      query.isPrivate = false;
    }

    const clubs = await Club.find(query)
      .populate('creator', 'username')
      .populate('members.user', 'username')
      .sort({ lastActivity: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-__v');

    const total = await Club.countDocuments(query);

    res.json({
      clubs,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get clubs error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get clubs'
    });
  }
});

// @route   POST /api/clubs
// @desc    Create a new club
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, category, isPrivate, coverImage } = req.body;

    // Validation
    if (!name || !description || !category) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Name, description, and category are required'
      });
    }

    // Check if club name already exists
    const existingClub = await Club.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    if (existingClub) {
      return res.status(400).json({
        error: 'Validation error',
        message: 'Club name already exists'
      });
    }

    // Normalize cover image if provided (supports Google Drive links)
    const normalizedCover = coverImage && typeof coverImage === 'string'
      ? normalizeGoogleImageLink(coverImage)
      : undefined;

    // Create new club
    const club = new Club({
      name,
      description,
      category,
      isPrivate: isPrivate || false,
      coverImage: normalizedCover || undefined,
      creator: req.user.id,
      members: [{
        user: req.user.id,
        role: 'owner',
        joinedAt: new Date()
      }]
    });

    await club.save();

    // Add club to user's clubs
    await User.findByIdAndUpdate(req.user.id, {
      $push: {
        clubs: {
          club: club._id,
          role: 'owner'
        }
      }
    });

    const populatedClub = await Club.findById(club._id)
      .populate('creator', 'username')
      .populate('members.user', 'username');

    res.status(201).json({
      message: 'Club created successfully',
      club: populatedClub
    });
  } catch (error) {
    console.error('Create club error:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation error',
        message: error.message
      });
    }
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to create club'
    });
  }
});

// @route   GET /api/clubs/:id
// @desc    Get club details
// @access  Public/Private based on club privacy
router.get('/:id', async (req, res) => {
  try {
    const club = await Club.findById(req.params.id)
      .populate('creator', 'username')
      .populate('members.user', 'username')
      .select('-__v');

    if (!club) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Club not found'
      });
    }

    // Check if user can access private club
    if (club.isPrivate && (!req.user || !club.isMember(req.user.id))) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'This is a private club'
      });
    }

    res.json({ club });
  } catch (error) {
    console.error('Get club details error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get club details'
    });
  }
});

// @route   PUT /api/clubs/:id/join
// @desc    Join a club
// @access  Private
router.put('/:id/join', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Club not found'
      });
    }

    if (club.isPrivate) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Cannot join private club directly'
      });
    }

    if (club.isMember(req.user.id)) {
      return res.status(400).json({
        error: 'Bad request',
        message: 'Already a member of this club'
      });
    }

    await club.addMember(req.user.id);

    // Add club to user's clubs
    await User.findByIdAndUpdate(req.user.id, {
      $push: {
        clubs: {
          club: club._id,
          role: 'member'
        }
      }
    });

    res.json({
      message: 'Successfully joined club',
      club
    });
  } catch (error) {
    console.error('Join club error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to join club'
    });
  }
});

// @route   PUT /api/clubs/:id/leave
// @desc    Leave a club
// @access  Private
router.put('/:id/leave', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);

    if (!club) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Club not found'
      });
    }

    if (!club.isMember(req.user.id)) {
      return res.status(400).json({
        error: 'Bad request',
        message: 'Not a member of this club'
      });
    }

    const memberRole = club.getMemberRole(req.user.id);
    if (memberRole === 'owner') {
      return res.status(400).json({
        error: 'Bad request',
        message: 'Club owner cannot leave the club'
      });
    }

    await club.removeMember(req.user.id);

    // Remove club from user's clubs
    await User.findByIdAndUpdate(req.user.id, {
      $pull: {
        clubs: { club: club._id }
      }
    });

    res.json({
      message: 'Successfully left club',
      club
    });
  } catch (error) {
    console.error('Leave club error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to leave club'
    });
  }
});

// @route   PUT /api/clubs/:id
// @desc    Update a club (owner only)
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) {
      return res.status(404).json({ error: 'Not found', message: 'Club not found' });
    }

    // Ensure creator exists before checking ownership
    if (!club.creator || club.creator.toString() !== req.user.id.toString()) {
      return res.status(403).json({ error: 'Forbidden', message: 'Only the club owner can edit the club' });
    }

    const { name, description, category, isPrivate, coverImage } = req.body;

    // If name is changing, ensure uniqueness
    if (name && name !== club.name) {
      const existingClub = await Club.findOne({ name: { $regex: new RegExp(`^${name}$`, 'i') }, _id: { $ne: club._id } });
      if (existingClub) {
        return res.status(400).json({ error: 'Validation error', message: 'Club name already exists' });
      }
      club.name = name;
    }

    if (typeof description === 'string') club.description = description;
    if (typeof category === 'string') club.category = category;
    if (typeof isPrivate === 'boolean') club.isPrivate = isPrivate;
    if (typeof coverImage === 'string') club.coverImage = normalizeGoogleImageLink(coverImage);

    await club.save();

    const populated = await Club.findById(club._id)
      .populate('creator', 'username')
      .populate('members.user', 'username');

    res.json({ message: 'Club updated successfully', club: populated });
  } catch (error) {
    console.error('Update club error:', error);
    res.status(500).json({ error: 'Server error', message: 'Failed to update club' });
  }
});

// @route   DELETE /api/clubs/:id
// @desc    Delete a club (owner only)
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id);
    if (!club) {
      return res.status(404).json({ error: 'Not found', message: 'Club not found' });
    }

    // Ensure creator exists before checking ownership
    if (!club.creator || club.creator.toString() !== req.user.id.toString()) {
      return res.status(403).json({ error: 'Forbidden', message: 'Only the club owner can delete the club' });
    }

    // Remove club from all users' club lists
    await User.updateMany(
      { 'clubs.club': club._id },
      { $pull: { clubs: { club: club._id } } }
    );

    // Cascade delete discussions and polls associated with this club
    await Discussion.deleteMany({ club: club._id });
    await Poll.deleteMany({ club: club._id });

    await club.deleteOne();

    res.json({ message: 'Club deleted successfully' });
  } catch (error) {
    console.error('Delete club error:', error);
    res.status(500).json({ error: 'Server error', message: 'Failed to delete club' });
  }
});

// @route   GET /api/clubs/:id/members
// @desc    Get club members
// @access  Private (club members only)
router.get('/:id/members', auth, async (req, res) => {
  try {
    const club = await Club.findById(req.params.id)
      .populate('members.user', 'username isWatchlistPublic')
      .select('members isPrivate');

    if (!club) {
      return res.status(404).json({
        error: 'Not found',
        message: 'Club not found'
      });
    }

    // Check if user can access this club's members
    if (club.isPrivate && !club.isMember(req.user.id)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'You must be a member of this club to view members'
      });
    }

    // For public clubs, only show members if user is authenticated
    if (!club.isPrivate && !req.user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication required to view club members'
      });
    }

    const members = club.members.map(member => ({
      user: member.user,
      role: member.role,
      joinedAt: member.joinedAt
    }));

    res.json({ members });
  } catch (error) {
    console.error('Get club members error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get club members'
    });
  }
});

// @route   GET /api/clubs/user/my-clubs
// @desc    Get user's clubs
// @access  Private
router.get('/user/my-clubs', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('clubs').lean();

    if (!user) {
      return res.status(404).json({
        error: 'Not found',
        message: 'User not found'
      });
    }

    const clubIds = user.clubs.map(c => c.club);
    const clubsFromDb = await Club.find({ _id: { $in: clubIds } })
      .select('name description category memberCount postCount lastActivity isPrivate coverImage creator')
      .lean();

    const clubsWithRoles = clubsFromDb.map(club => {
      const userClub = user.clubs.find(uc => uc.club.toString() === club._id.toString());
      return { ...club, role: userClub?.role };
    });
    res.json({ clubs: clubsWithRoles });
  } catch (error) {
    console.error('Get user clubs error:', error);
    res.status(500).json({
      error: 'Server error',
      message: 'Failed to get user clubs'
    });
  }
});

module.exports = router;
