const mongoose = require('mongoose');
const Club = require('./src/models/Club');
const Discussion = require('./src/models/Discussion');
const User = require('./src/models/User');

async function debugDiscussions500() {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/anime-tracker');
    console.log('Connected to database');

    const clubId = '68b9ab5a2fad2cd09c4357fb';
    console.log('Debugging club:', clubId);

    // Find the club
    const club = await Club.findById(clubId);
    if (!club) {
      console.log('❌ Club not found');
      return;
    }

    console.log('✅ Club found:', club.name);
    console.log('Club members count:', club.members.length);
    console.log('Club isPrivate:', club.isPrivate);

    // Check members structure
    console.log('\n📋 Members structure:');
    club.members.forEach((member, index) => {
      console.log(`Member ${index + 1}:`, {
        user: member.user,
        role: member.role,
        userType: typeof member.user,
        userId: member.user._id ? member.user._id.toString() : member.user.toString()
      });
    });

    // Find a user to test with (assuming there's at least one member)
    if (club.members.length > 0) {
      const firstMember = club.members[0];
      const testUserId = firstMember.user._id ? firstMember.user._id : firstMember.user;

      console.log('\n🧪 Testing membership check with user:', testUserId.toString());

      // Test the isMember method
      const isMember = club.isMember(testUserId);
      console.log('isMember result:', isMember);

      // Test manual membership check
      const manualCheck = club.members.some(member => {
        const memberUserId = member.user._id ? member.user._id.toString() : member.user.toString();
        return memberUserId === testUserId.toString();
      });
      console.log('Manual membership check:', manualCheck);

      // Try to find discussions
      console.log('\n🔍 Finding discussions for club...');
      const discussions = await Discussion.find({ club: clubId });
      console.log('Found discussions:', discussions.length);

      discussions.forEach((discussion, index) => {
        console.log(`Discussion ${index + 1}:`, {
          id: discussion._id,
          title: discussion.title,
          author: discussion.author
        });
      });
    }

    // Check if there are any orphaned discussions
    console.log('\n🔍 Checking for orphaned discussions...');
    const allDiscussions = await Discussion.find({}).populate('club', 'name');
    const orphaned = allDiscussions.filter(d => !d.club);
    console.log('Orphaned discussions:', orphaned.length);

  } catch (error) {
    console.error('❌ Debug error:', error);
    console.error('Error stack:', error.stack);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

debugDiscussions500();
