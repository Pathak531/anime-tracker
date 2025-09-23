const express = require('express');
const router = express.Router();

// In-memory announcements store for demo purposes
let announcements = [
  { id: 1, title: "New Feature", message: "Shared watchlists now live!" },
  { id: 2, title: "Maintenance", message: "Server downtime at 2 AM." }
];

// GET /api/announcements - Public route to fetch all announcements
router.get('/announcements', (req, res) => {
  res.json(announcements);
});

// POST /api/announcements - Admin only route to create new announcement
router.post('/announcements', (req, res) => {
  const { title, message } = req.body;
  if (!title || !message) {
    return res.status(400).json({ error: 'Title and message are required' });
  }

  const newAnnouncement = {
    id: announcements.length + 1,
    title,
    message,
    createdAt: new Date().toISOString()
  };

  announcements.unshift(newAnnouncement); // Add to beginning of array
  res.status(201).json(newAnnouncement);
});

// DELETE /api/announcements/:id - Admin only route to delete announcement
router.delete('/announcements/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const index = announcements.findIndex(a => a.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Announcement not found' });
  }

  announcements.splice(index, 1);
  res.json({ message: 'Announcement deleted successfully' });
});

module.exports = router;
