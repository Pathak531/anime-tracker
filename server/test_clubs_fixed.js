const axios = require('axios');

// Test configuration
const BASE_URL = 'http://localhost:4000/api';
let authToken = '';
let testUserId = '';
let testClubId = '';

// Test user credentials
const testUser = {
  username: 'testuser_' + Date.now(),
  email: `test${Date.now()}@example.com`,
  password: 'Testpass123'
};

async function testClubsFunctionality() {
  console.log('🧪 Testing Clubs Functionality...\n');

  try {
    // 1. Register test user
    console.log('1. Registering test user...');
    const registerResponse = await axios.post(`${BASE_URL}/auth/register`, testUser);
    console.log('✅ User registered successfully');

    // 2. Login to get token
    console.log('2. Logging in...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      username: testUser.username,
      password: testUser.password
    });
    authToken = loginResponse.data.token;
    testUserId = loginResponse.data.user.id;
    console.log('✅ Login successful');

    // 3. Create a test club
    console.log('3. Creating test club...');
    const clubData = {
      name: 'Test Club ' + Date.now(),
      description: 'A test club for functionality testing',
      category: 'anime',
      isPrivate: false
    };

    const createClubResponse = await axios.post(`${BASE_URL}/clubs`, clubData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    testClubId = createClubResponse.data.club._id;
    console.log('✅ Club created successfully:', testClubId);

    // 4. Test getting club members
    console.log('4. Testing club members endpoint...');
    const membersResponse = await axios.get(`${BASE_URL}/clubs/${testClubId}/members`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Members endpoint working:', membersResponse.data.members.length, 'members');

    // 5. Create a test discussion
    console.log('5. Creating test discussion...');
    const discussionData = {
      title: 'Test Discussion',
      content: 'This is a test discussion content',
      clubId: testClubId,
      hasSpoilers: false
    };

    const discussionResponse = await axios.post(`${BASE_URL}/discussions`, discussionData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    const discussionId = discussionResponse.data.discussion._id;
    console.log('✅ Discussion created successfully:', discussionId);

    // 6. Add a reply to the discussion
    console.log('6. Adding reply to discussion...');
    const replyData = {
      content: 'This is a test reply',
      hasSpoilers: false
    };

    const replyResponse = await axios.post(`${BASE_URL}/discussions/${discussionId}/reply`, replyData, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Reply added successfully');

    // 7. Get club discussions
    console.log('7. Testing club discussions endpoint...');
    const clubDiscussionsResponse = await axios.get(`${BASE_URL}/discussions/club/${testClubId}`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ Club discussions endpoint working:', clubDiscussionsResponse.data.discussions.length, 'discussions');

    // 8. Test getting user's clubs
    console.log('8. Testing user clubs endpoint...');
    const userClubsResponse = await axios.get(`${BASE_URL}/clubs/user/my-clubs`, {
      headers: { Authorization: `Bearer ${authToken}` }
    });
    console.log('✅ User clubs endpoint working:', userClubsResponse.data.clubs.length, 'clubs');

    // 9. Test getting all discussions
    console.log('9. Testing all discussions endpoint...');
    const allDiscussionsResponse = await axios.get(`${BASE_URL}/discussions`);
    console.log('✅ All discussions endpoint working:', allDiscussionsResponse.data.discussions.length, 'discussions');

    console.log('\n🎉 All tests passed! Clubs functionality is working correctly.');

  } catch (error) {
    console.error('\n❌ Test failed:', error.response?.data?.message || error.message);
    if (error.response?.data) {
      console.error('Error details:', error.response.data);
    }
  }
}

// Run the test
testClubsFunctionality();
