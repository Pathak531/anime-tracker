import api from './api';

export interface FollowData {
  id: string;
  username: string;
  followedAt: string;
}

export interface FollowStatus {
  isFollowing: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

class FollowApi {
  // Follow a user
  async followUser(userId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await api.post(`/follows/${userId}`);
      return response.data as ApiResponse<{ message: string }>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to follow user');
    }
  }

  // Unfollow a user
  async unfollowUser(userId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await api.delete(`/follows/${userId}`);
      return response.data as ApiResponse<{ message: string }>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to unfollow user');
    }
  }

  // Get user's followers
  async getFollowers(userId: string, page: number = 1, limit: number = 20): Promise<ApiResponse<{ followers: FollowData[]; total: number; page: number; totalPages: number }>> {
    try {
      const params: any = { page, limit };
      const response = await api.get(`/follows/followers/${userId}`, { params });
      return response.data as ApiResponse<{ followers: FollowData[]; total: number; page: number; totalPages: number }>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get followers');
    }
  }

  // Get users that a user is following
  async getFollowing(userId: string, page: number = 1, limit: number = 20): Promise<ApiResponse<{ following: FollowData[]; total: number; page: number; totalPages: number }>> {
    try {
      const params: any = { page, limit };
      const response = await api.get(`/follows/following/${userId}`, { params });
      return response.data as ApiResponse<{ following: FollowData[]; total: number; page: number; totalPages: number }>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to get following');
    }
  }

  // Check if current user is following another user
  async getFollowStatus(userId: string): Promise<ApiResponse<FollowStatus>> {
    try {
      const response = await api.get(`/follows/status/${userId}`);
      return response.data as ApiResponse<FollowStatus>;
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to check follow status');
    }
  }
}

export default new FollowApi();
