const mongoose = require('mongoose');

const pollOptionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: true,
    maxlength: 200,
    trim: true
  },
  votes: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    votedAt: {
      type: Date,
      default: Date.now
    }
  }],
  voteCount: {
    type: Number,
    default: 0
  }
});

const pollSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    maxlength: 200,
    trim: true
  },
  description: {
    type: String,
    maxlength: 1000,
    trim: true
  },
  type: {
    type: String,
    enum: ['episode', 'character', 'storyline', 'general'],
    default: 'general'
  },
  club: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Club',
    required: true
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  options: [pollOptionSchema],
  isActive: {
    type: Boolean,
    default: true
  },
  isAnonymous: {
    type: Boolean,
    default: false
  },
  expiresAt: {
    type: Date,
    default: null
  },
  totalVotes: {
    type: Number,
    default: 0
  },
  allowMultipleVotes: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// Index for efficient queries
pollSchema.index({ club: 1, isActive: 1, createdAt: -1 });
pollSchema.index({ expiresAt: 1 });

// Pre-save middleware to update vote counts
pollSchema.pre('save', function(next) {
  this.totalVotes = this.options.reduce((total, option) => total + option.voteCount, 0);
  next();
});

// Method to add a vote
pollSchema.methods.addVote = function(optionId, userId) {
  const option = this.options.id(optionId);
  if (!option) {
    throw new Error('Option not found');
  }

  // Check if user already voted (if not allowing multiple votes)
  if (!this.allowMultipleVotes) {
    const hasVoted = this.options.some(opt =>
      opt.votes.some(vote => vote.user.toString() === userId.toString())
    );
    if (hasVoted) {
      throw new Error('User has already voted');
    }
  }

  // Add vote
  option.votes.push({ user: userId });
  option.voteCount = option.votes.length;

  return this.save();
};

// Method to remove a vote
pollSchema.methods.removeVote = function(optionId, userId) {
  const option = this.options.id(optionId);
  if (!option) {
    throw new Error('Option not found');
  }

  // Find and remove the vote
  const voteIndex = option.votes.findIndex(vote =>
    vote.user.toString() === userId.toString()
  );

  if (voteIndex === -1) {
    throw new Error('Vote not found');
  }

  option.votes.splice(voteIndex, 1);
  option.voteCount = option.votes.length;

  return this.save();
};

// Method to check if user has voted
pollSchema.methods.hasUserVoted = function(userId) {
  return this.options.some(option =>
    option.votes.some(vote => vote.user.toString() === userId.toString())
  );
};

// Method to get the option ID that user voted for
pollSchema.methods.getUserVote = function(userId) {
  for (const option of this.options) {
    if (option.votes.some(vote => vote.user.toString() === userId.toString())) {
      return option._id;
    }
  }
  return null;
};

// Method to get results
pollSchema.methods.getResults = function() {
  return this.options.map(option => ({
    _id: option._id,
    text: option.text,
    voteCount: option.voteCount,
    percentage: this.totalVotes > 0 ? (option.voteCount / this.totalVotes) * 100 : 0
  }));
};

// Static method to find active polls by club
pollSchema.statics.findActiveByClub = function(clubId) {
  return this.find({
    club: clubId,
    isActive: true,
    $or: [
      { expiresAt: { $gt: new Date() } },
      { expiresAt: null }
    ]
  }).populate('author', 'username').sort({ createdAt: -1 });
};

const Poll = mongoose.model('Poll', pollSchema);

module.exports = Poll;
