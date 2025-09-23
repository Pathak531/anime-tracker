const axios = require('axios');

const TMDB_API_KEY = '83a743ab1e691048a226c2ca476bf86a';

async function testTMDBAPI() {
  try {
    console.log('Testing TMDB API connection...');
    const response = await axios.get('https://api.themoviedb.org/3/movie/550', {
      params: {
        api_key: TMDB_API_KEY
      },
      timeout: 10000
    });

    console.log('✅ TMDB API is working!');
    console.log('Movie title:', response.data.title);
    console.log('Release date:', response.data.release_date);
  } catch (error) {
    console.error('❌ TMDB API error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
  }
}

testTMDBAPI();
