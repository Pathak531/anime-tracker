import api from './api';

export interface WatchlistItem {
  _id: string;
  userId: string;
  showId: string;
  show: {
    _id: string;
    title: string;
    coverImage: string;
    episodes: number;
    duration: number;
    status: 'ongoing' | 'completed' | 'hiatus' | 'cancelled';
  };
  status: 'watching' | 'completed' | 'on-hold' | 'dropped' | 'plan-to-watch';
  progress: {
    episodesWatched: number;
    currentEpisode: number;
    totalEpisodes: number;
    timeWatched: number; // in minutes
  };
  rating?: number; // 1-10 rating
  review?: string;
  notes?: string;
  startDate?: string;
  finishDate?: string;
  rewatches: number;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddToWatchlistData {
  showId: string;
  status: 'watching' | 'completed' | 'on-hold' | 'dropped' | 'plan-to-watch';
  rating?: number;
  notes?: string;
}

export interface UpdateWatchlistData {
  status?: 'watching' | 'completed' | 'on-hold' | 'dropped' | 'plan-to-watch';
  progress?: {
    episodesWatched?: number;
    currentEpisode?: number;
    timeWatched?: number;
  };
  rating?: number;
  review?: string;
  notes?: string;
  startDate?: string;
  finishDate?: string;
  rewatches?: number;
  isPrivate?: boolean;
}

export interface WatchlistStats {
  totalShows: number;
  showsWatching: number;
  showsCompleted: number;
  showsOnHold: number;
  showsDropped: number;
  showsPlanToWatch: number;
  totalEpisodesWatched: number;
  totalTimeWatched: number;
  averageRating: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

class WatchlistApi {
  // Get user's watchlist
  async getWatchlist(status?: string, page: number = 1, limit: number = 20): Promise<ApiResponse<{ items: WatchlistItem[]; total: number; page: number; totalPages: number }>> {
    try {
      const params: any = { page, limit };
      if (status) params.status = status;
      
      const response = await api.get('/watchlist', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get watchlist');
    }
  }

  // Add show to watchlist
  async addToWatchlist(data: AddToWatchlistData): Promise<ApiResponse<WatchlistItem>> {
    try {
      const response = await api.post('/watchlist', data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to add show to watchlist');
    }
  }

  // Update watchlist item
  async updateWatchlistItem(itemId: string, data: UpdateWatchlistData): Promise<ApiResponse<WatchlistItem>> {
    try {
      const response = await api.put(`/watchlist/${itemId}`, data);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update watchlist item');
    }
  }

  // Remove show from watchlist
  async removeFromWatchlist(itemId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await api.delete(`/watchlist/${itemId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to remove show from watchlist');
    }
  }

  // Get watchlist statistics
  async getWatchlistStats(): Promise<ApiResponse<WatchlistStats>> {
    try {
      const response = await api.get('/watchlist/stats');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get watchlist statistics');
    }
  }

  // Mark episode as watched
  async markEpisodeWatched(itemId: string, episodeNumber: number): Promise<ApiResponse<WatchlistItem>> {
    try {
      const response = await api.post(`/watchlist/${itemId}/episodes`, { episodeNumber });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to mark episode as watched');
    }
  }

  // Get watchlist by status
  async getWatchlistByStatus(status: 'watching' | 'completed' | 'on-hold' | 'dropped' | 'plan-to-watch'): Promise<ApiResponse<WatchlistItem[]>> {
    try {
      const response = await api.get(`/watchlist/status/${status}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get watchlist by status');
    }
  }

  // Search watchlist
  async searchWatchlist(query: string, status?: string): Promise<ApiResponse<WatchlistItem[]>> {
    try {
      const params: any = { query };
      if (status) params.status = status;
      
      const response = await api.get('/watchlist/search', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to search watchlist');
    }
  }
}

export default new WatchlistApi();
