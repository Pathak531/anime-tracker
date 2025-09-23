const express = require('express');
const { body, validationResult } = require('express-validator');
const nodemailer = require('nodemailer');
const auth = require('../middleware/auth');
const Reminder = require('../models/Reminder');
const User = require('../models/User');

const router = express.Router();

// Email transporter (reused). Ensure env.local has SMTP_* variables.
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendEmail(to, subject, text, html) {
  if (!to) throw new Error('Missing email recipient');
  return transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    text,
    html: html || `<p>${text}</p>`,
  });
}

// Create a reminder
router.post(
  '/',
  auth,
  [
    body('scheduledAt').isISO8601().toDate().withMessage('scheduledAt must be a valid ISO date'),
    body('channel').optional().isIn(['email', 'push']).withMessage('Invalid channel'),
    body('label').optional().isString().isLength({ max: 100 }),
    body('tmdb').optional().custom((v) => (v && typeof v === 'object') || v === undefined),
    body('showId').optional().isString(),
    body('timezone').optional().isString(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }

    try {
      const { scheduledAt, channel = 'email', label = 'Reminder', tmdb, showId, timezone, notes } = req.body;

      // Defensive checks for required fields
      if (!scheduledAt || !channel || !label) {
        return res.status(400).json({ error: 'Missing required fields' });
      }
      if (tmdb) {
        if (!tmdb.id || !tmdb.mediaType || !tmdb.title) {
          return res.status(400).json({ error: 'Incomplete tmdb data' });
        }
      }

      const reminder = await Reminder.create({
        userId: req.user._id,
        scheduledAt,
        channel,
        label,
        tmdb: tmdb || undefined,
        showId: showId || undefined,
        timezone: timezone || null,
        notes: notes || '',
      });

      res.status(201).json({ message: 'Reminder created', reminder });
    } catch (err) {
      console.error('Create reminder error:', err);
      res.status(500).json({ error: 'Server error', message: 'Failed to create reminder' });
    }
  }
);

// List reminders for current user
router.get('/', auth, async (req, res) => {
  try {
    const reminders = await Reminder.find({ userId: req.user._id }).sort({ scheduledAt: 1 });
    res.json({ reminders });
  } catch (err) {
    console.error('List reminders error:', err);
    res.status(500).json({ error: 'Server error', message: 'Failed to list reminders' });
  }
});

// Delete reminder
router.delete('/:id', auth, async (req, res) => {
  try {
    const reminder = await Reminder.findOne({ _id: req.params.id, userId: req.user._id });
    if (!reminder) return res.status(404).json({ error: 'Not found', message: 'Reminder not found' });
    await reminder.deleteOne();
    res.json({ message: 'Reminder deleted' });
  } catch (err) {
    console.error('Delete reminder error:', err);
    res.status(500).json({ error: 'Server error', message: 'Failed to delete reminder' });
  }
});

// Lightweight in-process scheduler to send due email reminders
// This runs in the API process; for production consider a separate worker.
let schedulerStarted = false;
async function startScheduler() {
  if (schedulerStarted) return;
  schedulerStarted = true;
  const intervalMs = 60 * 1000; // 1 minute
  setInterval(async () => {
    try {
      const now = new Date();
      // Fetch due, undelivered reminders within past 5 minutes (to avoid clock drift)
      const due = await Reminder.find({ delivered: false, scheduledAt: { $lte: now } }).limit(50);
      if (!due.length) return;

      for (const r of due) {
        try {
          const user = await User.findById(r.userId);
          if (!user) {
            r.delivered = true;
            r.deliveredAt = new Date();
            await r.save();
            continue;
          }

          const title = r.tmdb?.title || r.label || 'Reminder';
          const when = r.scheduledAt.toISOString();
          const subject = `Reminder: ${title}`;
          const text = `Your reminder "${title}" is due now (scheduled at ${when}).`;

          if (r.channel === 'email') {
            await sendEmailFunction(user.email, subject, text);
          } else {
            // Placeholder for push; add Web Push later
          }

          r.delivered = true;
          r.deliveredAt = new Date();
          await r.save();
        } catch (e) {
          console.error('Delivery error for reminder', r._id, e);
        }
      }
    } catch (err) {
      console.error('Scheduler tick error:', err);
    }
  }, intervalMs);
}

// Start scheduler only if SMTP is configured
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  startScheduler();
} else {
  console.log('SMTP not configured, reminders scheduler disabled');
}

// Mock email sending function for development/testing
async function mockSendEmail(to, subject, text, html) {
  console.log('Mock email sent:', { to, subject, text });
  return { messageId: 'mock-' + Date.now() };
}

// Use mock email sending if SMTP is not configured
const sendEmailFunction = (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
  ? sendEmail
  : mockSendEmail;

module.exports = router;
