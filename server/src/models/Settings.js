const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  siteName: { type: String, default: 'Anime Tracker' },
  siteDescription: { type: String, default: 'Your favorite place to track anime and TV shows.' },
  maintenanceMode: { type: Boolean, default: false },
  registrationEnabled: { type: Boolean, default: true },
  emailVerificationRequired: { type: Boolean, default: false },
  maxFileSize: { type: Number, default: 5 }, // in MB
  allowedFileTypes: { type: [String], default: ['jpg', 'png', 'gif'] },
  bannedWords: { type: [String], default: [] },
  apiRateLimit: { type: Number, default: 100 }, // requests per minute
  defaultTheme: { type: String, enum: ['light', 'dark'], default: 'light' },
  enablePushNotifications: { type: Boolean, default: true },
  enableEmailNotifications: { type: Boolean, default: true },
  features: {
    reviews: { type: Boolean, default: true },
    polls: { type: Boolean, default: true },
    clubs: { type: Boolean, default: true },
  },
  // Singleton pattern: ensure only one settings document exists
  singleton: {
    type: String,
    default: 'singleton',
    unique: true,
    required: true,
  },
}, {
  timestamps: true,
});

// Static method to get the settings document
settingsSchema.statics.getSettings = async function() {
  let settings = await this.findOne({ singleton: 'singleton' });
  if (!settings) {
    settings = await this.create({ singleton: 'singleton' });
  }
  return settings;
};

module.exports = mongoose.model('Settings', settingsSchema);