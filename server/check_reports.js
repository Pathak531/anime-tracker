const mongoose = require('mongoose');
require('dotenv').config({ path: './env.local' });

async function checkReports() {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/anime-tracker');
    console.log('Connected to MongoDB');

    const Report = require('./src/models/Report');

    const spoilerReports = await Report.find({ type: 'spoiler' }).populate('author reportedBy');
    const spamReports = await Report.find({ type: 'spam' }).populate('author reportedBy');

    console.log('=== SPOILER REPORTS ===');
    console.log('Total spoiler reports:', spoilerReports.length);
    spoilerReports.forEach((report, index) => {
      console.log(`${index + 1}. ID: ${report._id}`);
      console.log(`   Content: ${report.content.substring(0, 100)}...`);
      console.log(`   Author: ${report.author?.username || 'Unknown'}`);
      console.log(`   Reported by: ${report.reportedBy?.username || 'Unknown'}`);
      console.log(`   Resolved: ${report.isResolved}`);
      console.log(`   Created: ${report.createdAt}`);
      console.log('---');
    });

    console.log('\n=== SPAM REPORTS ===');
    console.log('Total spam reports:', spamReports.length);
    spamReports.forEach((report, index) => {
      console.log(`${index + 1}. ID: ${report._id}`);
      console.log(`   Content: ${report.content.substring(0, 100)}...`);
      console.log(`   Author: ${report.author?.username || 'Unknown'}`);
      console.log(`   Reported by: ${report.reportedBy?.username || 'Unknown'}`);
      console.log(`   Resolved: ${report.isResolved}`);
      console.log(`   Created: ${report.createdAt}`);
      console.log('---');
    });

    await mongoose.disconnect();
    console.log('\nDisconnected from MongoDB');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

checkReports();
