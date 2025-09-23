const mongoose = require('mongoose');

const replySchema = new mongoose.Schema({
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 2000,
    trim: true
  },
  hasSpoilers: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

const discussionSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    maxlength: 200,
    trim: true
  },
  content: {
    type: String,
    required: true,
    maxlength: 5000,
    trim: true
  },
  hasSpoilers: {
    type: Boolean,
    default: false
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  club: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Club',
    required: true
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  isLocked: {
    type: Boolean,
    default: false
  },
  replies: [replySchema],
  replyCount: {
    type: Number,
    default: 0
  },
  lastReply: {
    type: Date,
    default: Date.now
  },
  views: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

// Index for search
discussionSchema.index({ title: 'text', content: 'text' });

// Pre-save middleware to update reply count
discussionSchema.pre('save', function(next) {
  this.replyCount = this.replies.length;
  this.lastReply = this.replies.length > 0
    ? this.replies[this.replies.length - 1].createdAt
    : this.createdAt;
  next();
});

// Static method to find by club
discussionSchema.statics.findByClub = function(clubId) {
  return this.find({ club: clubId }).sort({ isPinned: -1, lastReply: -1 });
};

// Static method to find recent discussions
discussionSchema.statics.findRecent = function(limit = 10) {
  return this.find({})
    .populate('author', 'username')
    .populate('club', 'name')
    .sort({ lastReply: -1 })
    .limit(limit);
};

// Method to add reply
discussionSchema.methods.addReply = function(authorId, content, hasSpoilers = false) {
  this.replies.push({
    author: authorId,
    content: content,
    hasSpoilers: hasSpoilers,
    createdAt: new Date(),
    updatedAt: new Date()
  });
  this.lastReply = new Date();
  return this.save();
};

// Method to increment views
discussionSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

const Discussion = mongoose.model('Discussion', discussionSchema);

module.exports = Discussion;
