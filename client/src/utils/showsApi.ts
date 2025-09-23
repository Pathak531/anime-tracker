import api from './api';

export interface Show {
  _id: string;
  title: string;
  originalTitle?: string;
  type: 'anime' | 'tv' | 'movie';
  status: 'ongoing' | 'completed' | 'hiatus' | 'cancelled';
  format: 'tv' | 'movie' | 'ova' | 'ona' | 'special';
  episodes: number;
  duration: number; // in minutes
  season: string;
  year: number;
  genres: string[];
  description: string;
  coverImage: string;
  bannerImage?: string;
  rating: number;
  ratingCount: number;
  popularity: number;
  source: string;
  studio?: string;
  director?: string;
  airingSchedule?: {
    nextEpisode?: string;
    lastEpisode?: string;
  };
  externalIds?: {
    malId?: number;
    tmdbId?: number;
    imdbId?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ShowSearchParams {
  query?: string;
  type?: 'anime' | 'tv' | 'movie';
  status?: 'ongoing' | 'completed' | 'hiatus' | 'cancelled';
  format?: 'tv' | 'movie' | 'ova' | 'ona' | 'special';
  genres?: string[];
  year?: number;
  season?: string;
  rating?: number;
  sortBy?: 'title' | 'rating' | 'popularity' | 'year' | 'episodes';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface ShowSearchResponse {
  shows: Show[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

class ShowsApi {
  // Search shows with filters
  async searchShows(params: ShowSearchParams = {}): Promise<ApiResponse<ShowSearchResponse>> {
    try {
      const response = await api.get('/shows/search', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to search shows');
    }
  }

  // Get show by ID
  async getShowById(id: string): Promise<ApiResponse<Show>> {
    try {
      const response = await api.get(`/shows/${id}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get show details');
    }
  }

  // Get popular shows
  async getPopularShows(limit: number = 20): Promise<ApiResponse<Show[]>> {
    try {
      const response = await api.get('/shows/popular', { params: { limit } });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get popular shows');
    }
  }

  // Get shows by genre
  async getShowsByGenre(genre: string, limit: number = 20): Promise<ApiResponse<Show[]>> {
    try {
      const response = await api.get(`/shows/genre/${genre}`, { params: { limit } });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get shows by genre');
    }
  }

  // Get shows by season and year
  async getShowsBySeason(season: string, year: number, limit: number = 20): Promise<ApiResponse<Show[]>> {
    try {
      const response = await api.get('/shows/season', { params: { season, year, limit } });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get shows by season');
    }
  }

  // Get recommendations based on show ID
  async getRecommendations(showId: string, limit: number = 10): Promise<ApiResponse<Show[]>> {
    try {
      const response = await api.get(`/shows/${showId}/recommendations`, { params: { limit } });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get recommendations');
    }
  }
}

export default new ShowsApi();

