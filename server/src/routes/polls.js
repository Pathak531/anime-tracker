const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Poll = require('../models/Poll');

// Create a new poll
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, type, club, options, isAnonymous, expiresAt, allowMultipleVotes } = req.body;
    if (!title || !club || !options || options.length < 2) {
      return res.status(400).json({ message: 'Title, club, and at least two options are required' });
    }

    const poll = new Poll({
      title,
      description,
      type,
      club,
      author: req.user._id,
      options: options.map(opt => ({ text: opt })),
      isAnonymous: !!isAnonymous,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      allowMultipleVotes: !!allowMultipleVotes
    });

    await poll.save();
    res.status(201).json({ poll });
  } catch (error) {
    console.error('Error creating poll:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get active polls for a club
router.get('/club/:clubId', auth, async (req, res) => {
  try {
    const polls = await Poll.findActiveByClub(req.params.clubId);

    // Calculate percentages for each poll's options
    const pollsWithPercentages = polls.map(poll => {
      const results = poll.getResults();
      const pollWithPercentages = {
        ...poll.toObject(),
        options: poll.options.map((option, index) => ({
          ...option.toObject(),
          percentage: results[index].percentage
        }))
      };

      // Add voting information
      pollWithPercentages.votedUsers = poll.isAnonymous ? [] : [...new Set(poll.options.flatMap(opt => opt.votes.map(v => v.user.toString())))];
      pollWithPercentages.userVote = poll.getUserVote(req.user._id);

      return pollWithPercentages;
    });

    res.json({ polls: pollsWithPercentages });
  } catch (error) {
    console.error('Error fetching polls:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get poll details by id
router.get('/:pollId', auth, async (req, res) => {
  try {
    const poll = await Poll.findById(req.params.pollId).populate('author', 'username');
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }

    // Calculate percentages for each option
    const results = poll.getResults();
    const pollWithPercentages = {
      ...poll.toObject(),
      options: poll.options.map((option, index) => ({
        ...option.toObject(),
        percentage: results[index].percentage
      }))
    };

    // Add voting information
    pollWithPercentages.votedUsers = poll.isAnonymous ? [] : [...new Set(poll.options.flatMap(opt => opt.votes.map(v => v.user.toString())))];
    pollWithPercentages.userVote = poll.getUserVote(req.user._id);

    res.json({ poll: pollWithPercentages });
  } catch (error) {
    console.error('Error fetching poll:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Vote on a poll option
router.post('/:pollId/vote', auth, async (req, res) => {
  try {
    const { optionId } = req.body;
    const poll = await Poll.findById(req.params.pollId);
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }

    // Check if poll is active and not expired
    if (!poll.isActive) {
      return res.status(400).json({ message: 'Poll is not active' });
    }
    if (poll.expiresAt && new Date(poll.expiresAt) < new Date()) {
      return res.status(400).json({ message: 'Poll has expired' });
    }

    await poll.addVote(optionId, req.user._id);

    // Return updated poll with percentages
    const updatedPoll = await Poll.findById(req.params.pollId).populate('author', 'username');
    const results = updatedPoll.getResults();
    const pollWithPercentages = {
      ...updatedPoll.toObject(),
      options: updatedPoll.options.map((option, index) => ({
        ...option.toObject(),
        percentage: results[index].percentage
      }))
    };

    // Add voting information
    pollWithPercentages.votedUsers = updatedPoll.isAnonymous ? [] : [...new Set(updatedPoll.options.flatMap(opt => opt.votes.map(v => v.user.toString())))];
    pollWithPercentages.userVote = updatedPoll.getUserVote(req.user._id);

    res.json({ message: 'Vote recorded', poll: pollWithPercentages });
  } catch (error) {
    console.error('Error voting on poll:', error);
    res.status(400).json({ message: error.message || 'Error voting' });
  }
});

// Remove vote from a poll option
router.post('/:pollId/unvote', auth, async (req, res) => {
  try {
    const { optionId } = req.body;
    const poll = await Poll.findById(req.params.pollId);
    if (!poll) {
      return res.status(404).json({ message: 'Poll not found' });
    }
    await poll.removeVote(optionId, req.user._id);
    res.json({ message: 'Vote removed' });
  } catch (error) {
    console.error('Error removing vote:', error);
    res.status(400).json({ message: error.message || 'Error removing vote' });
  }
});

module.exports = router;
