import api from './api';

export interface WatchlistItem {
  _id: string;
  userId: string;
  showId: {
    _id: string;
    title: string;
    coverImage: string;
    episodes: number;
    duration: number;
    status: 'ongoing' | 'completed' | 'hiatus' | 'cancelled';
    tmdbId?: number;
    mediaType?: 'movie' | 'tv';
  };
  tmdbDetails?: {
    title: string;
    coverImage: string;
    number_of_episodes: number;
    status: string;
    overview: string;
    mediaType: 'movie' | 'tv';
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
  sharedWith?: string[];
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AddToWatchlistData {
  showId: string;
  status: 'watching' | 'completed' | 'on-hold' | 'dropped' | 'plan-to-watch';
  rating?: number;
  notes?: string;
  // Optional full show metadata to avoid backend fetch
  showData?: {
    title: string;
    imageUrl?: string;
    totalEpisodes?: number;
    duration?: number;
    showStatus?: string;
    mediaType: 'movie' | 'tv';
    tmdbId: number;
  };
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
  sharedWith?: string[];
  isPublic?: boolean;
}

export interface WatchlistStats {
  totalShows: number;
  watching: number;
  completed: number;
  onHold: number;
  dropped: number;
  planToWatch: number;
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
  async getWatchlist(status?: string, page: number = 1, limit: number = 20): Promise<ApiResponse<{
    data: WatchlistItem[];
    pagination: {
      currentPage: number;
      totalPages: number;
      totalItems: number;
    };
  }>> {
    try {
      const params: any = { page, limit };
      if (status) params.status = status;

      const response = await api.get('/watchlist', { params });
      // The server returns { success: true, data: enrichedItems, pagination: ... }
      // The frontend expects { success: true, data: { data: items, pagination: ... } }
      // We need to wrap the response to match the expected structure.
      const apiResponse = response.data as ApiResponse<any>;
      return {
        success: apiResponse.success,
        data: apiResponse, // The component expects the pagination and data to be nested
      } as any;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get watchlist');
    }
  }

  // Add show to watchlist
  async addToWatchlist(data: AddToWatchlistData): Promise<ApiResponse<WatchlistItem>> {
    // Client-side validation
    if (!data.showId || !data.status || !data.showData) {
      throw new Error('Invalid data provided to addToWatchlist. Required fields are missing.');
    }
    if (!data.showData.title || !data.showData.mediaType || !data.showData.tmdbId) {
      throw new Error('Missing required showData fields: title, mediaType, or tmdbId.');
    }
    if (!/^tmdb-(tv|movie)-\d+$/.test(data.showId)) {
      throw new Error('Invalid showId format. Expected "tmdb-{mediaType}-{tmdbId}".');
    }

    try {
      const response = await api.post('/watchlist', data);
      return response.data as ApiResponse<WatchlistItem>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to add show to watchlist');
    }
  }

  // Update watchlist item
  async updateWatchlistItem(itemId: string, data: UpdateWatchlistData): Promise<ApiResponse<WatchlistItem>> {
    try {
      const response = await api.put(`/watchlist/${itemId}`, data);
      return response.data as ApiResponse<WatchlistItem>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update watchlist item');
    }
  }

  // Remove show from watchlist
  async removeFromWatchlist(itemId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await api.delete(`/watchlist/${itemId}`);
      return response.data as ApiResponse<{ message: string }>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to remove show from watchlist');
    }
  }

  // Get watchlist statistics
  async getWatchlistStats(): Promise<ApiResponse<WatchlistStats>> {
    try {
      const response = await api.get('/watchlist/stats');
      return response.data as ApiResponse<WatchlistStats>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get watchlist statistics');
    }
  }

  // Mark episode as watched
  async markEpisodeWatched(itemId: string, episodeNumber: number): Promise<ApiResponse<WatchlistItem>> {
    try {
      const response = await api.post(`/watchlist/${itemId}/episodes`, { episodeNumber });
      return response.data as ApiResponse<WatchlistItem>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to mark episode as watched');
    }
  }

  // Get watchlist by status
  async getWatchlistByStatus(status: 'watching' | 'completed' | 'on-hold' | 'dropped' | 'plan-to-watch'): Promise<ApiResponse<WatchlistItem[]>> {
    try {
      const response = await api.get(`/watchlist/status/${status}`);
      return response.data as ApiResponse<WatchlistItem[]>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get watchlist by status');
    }
  }

  // Get a user's public watchlist
  async getPublicWatchlist(username: string, status?: string, page: number = 1, limit: number = 20): Promise<ApiResponse<{ user: { id: string; username: string }, items: WatchlistItem[]; total: number; page: number; totalPages: number }>> {
    try {
      const params: any = { page, limit };
      if (status) params.status = status;
      const response = await api.get(`/watchlist/public/${encodeURIComponent(username)}`, { params });
      return response.data as ApiResponse<{ user: { id: string; username: string }, items: WatchlistItem[]; total: number; page: number; totalPages: number }>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get public watchlist');
    }
  }

  // Search watchlist
  async searchWatchlist(query: string, status?: string): Promise<ApiResponse<WatchlistItem[]>> {
    try {
      const params: any = { query };
      if (status) params.status = status;

      const response = await api.get('/watchlist/search', { params });
      return response.data as ApiResponse<WatchlistItem[]>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to search watchlist');
    }
  }

  // Share watchlist item
  async shareWatchlistItem(itemId: string, userIds?: string[], isPublic?: boolean): Promise<ApiResponse<WatchlistItem>> {
    try {
      const response = await api.post(`/watchlist/${itemId}/share`, { userIds, isPublic: isPublic });
      return response.data as ApiResponse<WatchlistItem>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to share watchlist item');
    }
  }

  // Get shared watchlist items
  async getSharedWatchlist(page: number = 1, limit: number = 20): Promise<ApiResponse<{ items: WatchlistItem[]; total: number; page: number; totalPages: number }>> {
    try {
      const params: any = { page, limit };
      const response = await api.get('/watchlist/shared', { params });
      return response.data as ApiResponse<{ items: WatchlistItem[]; total: number; page: number; totalPages: number }>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get shared watchlist');
    }
  }

  // Update missing show data from TMDB
  async updateMissingShows(): Promise<ApiResponse<{ updated: number; message: string }>> {
    try {
      const response = await api.post('/watchlist/update-missing-shows');
      return response.data as ApiResponse<{ updated: number; message: string }>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update missing shows');
    }
  }

  // Toggle public status of watchlist
  async togglePublicWatchlist(isPublic: boolean): Promise<ApiResponse<{ isPublic: boolean }>> {
    try {
      const response = await api.put('/auth/me', { isWatchlistPublic: isPublic });
      return response.data as ApiResponse<{ isPublic: boolean }>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update watchlist privacy');
    }
  }
}

export default new WatchlistApi();
