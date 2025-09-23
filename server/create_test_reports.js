const mongoose = require('mongoose');
require('dotenv').config({ path: './env.local' });

async function createTestReports() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/anime-tracker');
    console.log('Connected to MongoDB');

    const User = require('./src/models/User');
    const Report = require('./src/models/Report');

    // Get some users for testing
    const users = await User.find().limit(5);
    if (users.length < 2) {
      console.log('Need at least 2 users to create test reports. Creating test users first...');

      const testUser1 = new User({
        username: 'testuser1',
        email: 'test1@example.com',
        password: 'password123',
        isAdmin: false
      });

      const testUser2 = new User({
        username: 'testuser2',
        email: 'test2@example.com',
        password: 'password123',
        isAdmin: false
      });

      await testUser1.save();
      await testUser2.save();
      users.push(testUser1, testUser2);
      console.log('Created test users');
    }

    // Create test spoiler reports
    const spoilerReports = [
      {
        type: 'spoiler',
        content: 'In Attack on Titan, Eren dies at the end and becomes the villain everyone was trying to stop.',
        contentType: 'review',
        contentId: new mongoose.Types.ObjectId(), // Mock content ID
        author: users[0]._id,
        reportedBy: users[1]._id,
        reason: 'Contains major plot spoilers without warning',
        isResolved: false
      },
      {
        type: 'spoiler',
        content: 'The final episode of Death Note reveals that Light Yagami loses and dies.',
        contentType: 'discussion',
        contentId: new mongoose.Types.ObjectId(), // Mock content ID
        author: users[1]._id,
        reportedBy: users[0]._id,
        reason: 'Spoiler discussion without spoiler tags',
        isResolved: false
      }
    ];

    // Create test spam reports
    const spamReports = [
      {
        type: 'spam',
        content: 'Buy cheap watches! Best prices! Click here: https://fake-watch-site.com',
        contentType: 'review',
        contentId: new mongoose.Types.ObjectId(), // Mock content ID
        author: users[0]._id,
        reportedBy: users[1]._id,
        reason: 'Advertisement/promotional content',
        isResolved: false
      },
      {
        type: 'spam',
        content: 'This show is terrible! Everyone should watch something else instead.',
        contentType: 'comment',
        contentId: new mongoose.Types.ObjectId(), // Mock content ID
        author: users[1]._id,
        reportedBy: users[0]._id,
        reason: 'Offensive and unhelpful comment',
        isResolved: false
      }
    ];

    // Insert test reports
    await Report.insertMany([...spoilerReports, ...spamReports]);
    console.log('Created test reports successfully!');

    // Verify the reports were created
    const spoilerCount = await Report.countDocuments({ type: 'spoiler' });
    const spamCount = await Report.countDocuments({ type: 'spam' });

    console.log(`Created ${spoilerCount} spoiler reports and ${spamCount} spam reports`);

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  } catch (error) {
    console.error('Error creating test reports:', error);
    process.exit(1);
  }
}

createTestReports();
