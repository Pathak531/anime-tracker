const axios = require('axios');

async function testWatchlistAPI() {
  try {
    console.log('🔍 Testing Watchlist API...\n');

    // Test health endpoint first
    try {
      const healthResponse = await axios.get('http://localhost:4000/health');
      console.log('✅ Server is running');
    } catch (error) {
      console.log('❌ Server is not running or not accessible');
      return;
    }

    // Test watchlist endpoint (should return 401 without auth)
    try {
      const watchlistResponse = await axios.get('http://localhost:4000/api/watchlist');
      console.log('❌ Watchlist endpoint should require authentication');
    } catch (error) {
      if (error.response && error.response.status === 401) {
        console.log('✅ Watchlist endpoint properly requires authentication');
      } else {
        console.log('❌ Unexpected error:', error.message);
      }
    }

    // Test with authentication
    try {
      // First login to get a token
      const loginResponse = await axios.post('http://localhost:4000/api/auth/login', {
        username: 'testuser',
        password: 'password123'
      });

      if (loginResponse.data.token) {
        const token = loginResponse.data.token;
        console.log('✅ Successfully logged in');

        // Now test watchlist with token
        const watchlistAuthResponse = await axios.get('http://localhost:4000/api/watchlist', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        console.log('✅ Watchlist API working with authentication');
        console.log(`📊 Found ${watchlistAuthResponse.data.data.length} watchlist items`);

        if (watchlistAuthResponse.data.data.length > 0) {
          console.log('🎉 Watchlist is populated with data!');
          console.log('📋 Sample item:', JSON.stringify(watchlistAuthResponse.data.data[0], null, 2));
        } else {
          console.log('⚠️ Watchlist is empty - this might be the issue');
        }
      }
    } catch (error) {
      console.log('❌ Authentication or watchlist error:', error.response?.data?.message || error.message);
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testWatchlistAPI();
