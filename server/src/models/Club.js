const mongoose = require('mongoose');

const clubSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    minlength: 3,
    maxlength: 50,
    trim: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 500,
    trim: true
  },
  category: {
    type: String,
    required: true,
    enum: ['anime', 'tv-series', 'genre', 'manga', 'movies'],
    default: 'anime'
  },
  isPrivate: {
    type: Boolean,
    default: false
  },
  isApproved: {
    type: Boolean,
    default: false
  },
  coverImage: {
    type: String,
    default: '/placeholder-club.jpg'
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String, enum: ['owner', 'admin', 'moderator', 'member'], default: 'member' },
    joinedAt: { type: Date, default: Date.now }
  }],
  memberCount: {
    type: Number,
    default: 1
  },
  postCount: {
    type: Number,
    default: 0
  },
  lastActivity: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Index for search
clubSchema.index({ name: 'text', description: 'text' });

// Virtual for member count
clubSchema.virtual('currentMemberCount').get(function() {
  return this.members.length;
});

// Pre-save middleware to update member count
clubSchema.pre('save', function(next) {
  this.memberCount = this.members.length;
  next();
});

// Static method to find by category
clubSchema.statics.findByCategory = function(category) {
  return this.find({ category });
};

// Static method to find public clubs
clubSchema.statics.findPublic = function() {
  return this.find({ isPrivate: false });
};

// Method to add member
clubSchema.methods.addMember = function(userId, role = 'member') {
  if (!this.members.some(member => member.user.toString() === userId.toString())) {
    this.members.push({
      user: userId,
      role: role,
      joinedAt: new Date()
    });
    this.lastActivity = new Date();
    return this.save();
  }
  return Promise.resolve(this);
};

// Method to remove member
clubSchema.methods.removeMember = function(userId) {
  this.members = this.members.filter(member => member.user.toString() !== userId.toString());
  this.lastActivity = new Date();
  return this.save();
};

// Method to check if user is member
clubSchema.methods.isMember = function(userId) {
  if (!userId) return false;

  try {
    return this.members.some(member => {
      try {
        // Handle both populated and non-populated user objects
        const memberUserId = member.user?._id ? member.user._id.toString() : member.user?.toString();
        return memberUserId === userId.toString();
      } catch (err) {
        console.error('Error checking member ID:', err);
        return false;
      }
    });
  } catch (error) {
    console.error('Error in isMember method:', error);
    return false;
  }
};

// Method to get member role
clubSchema.methods.getMemberRole = function(userId) {
  if (!userId) return null;

  try {
    const member = this.members.find(member => {
      try {
        const memberUserId = member.user?._id ? member.user._id.toString() : member.user?.toString();
        return memberUserId === userId.toString();
      } catch (err) {
        console.error('Error checking member ID in getMemberRole:', err);
        return false;
      }
    });
    return member ? member.role : null;
  } catch (error) {
    console.error('Error in getMemberRole method:', error);
    return null;
  }
};

const Club = mongoose.model('Club', clubSchema);

module.exports = Club;
