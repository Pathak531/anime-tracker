import { useQuery } from '@tanstack/react-query'
import api from '../utils/api'
import { useAuth } from './useAuth'

export interface RecommendationItem {
  id: number
  media_type: 'movie' | 'tv'
  title?: string
  name?: string
  overview: string
  poster_path: string
  backdrop_path?: string
  vote_average: number
  vote_count: number
  popularity: number
  release_date?: string
  first_air_date?: string
  genre_ids: number[]
  adult: boolean
}
 
export function useAIRecommendations({ limit = 20, enabled = true, showId }: { limit?: number; enabled?: boolean, showId?: string } = {}) {
  const { user } = useAuth()
  const queryKey = ['ai-recommendations', user?.id, limit, showId];
 
  return useQuery(
    queryKey,
    async () => {
      const params: any = { limit };
      if (showId) params.showId = showId;
      const { data } = await api.get<{ success: boolean; results: RecommendationItem[] }>(`/recommendations/ai`, { params })
      return data
    },
    {
      enabled: !!user && enabled,
      staleTime: 1000 * 60 * 60, // 1 hour
      cacheTime: 1000 * 60 * 60 * 24, // 24 hours
      retry: 1,
    }
  )
}

export interface UserBehaviorData {
  ratings: Array<{
    tmdbId: number;
    mediaType: 'movie' | 'tv';
    rating: number;
    createdAt: string;
  }>;
  reviews: Array<{
    tmdbId: number;
    mediaType: 'movie' | 'tv';
    rating: number;
    createdAt: string;
  }>;
  watchlist: Array<{
    tmdbId: number;
    mediaType: 'movie' | 'tv';
    status: string;
    createdAt: string;
  }>;
}

export function useUserBehavior({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery(
    ['user-behavior'],
    async () => {
      const { data } = await api.get<{ success: boolean; data: UserBehaviorData }>(`/recommendations/user-behavior`)
      return data
    },
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
      enabled
    }
  )
}
