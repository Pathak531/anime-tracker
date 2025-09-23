import { useQuery } from '@tanstack/react-query'
import api from '../lib/api'

export interface UserStats {
  // Basic stats
  totalWatchTime: number
  completionRate: number
  totalShows: number
  averageRating: number

  // Status distribution
  statusDistribution: {
    watching: number
    completed: number
    'on-hold': number
    dropped: number
    'plan-to-watch': number
  }

  // Genre preferences
  genrePreferences: Record<string, number>
  topGenres: [string, number][]

  // Watch history over time
  watchHistory: {
    month: string
    count: number
  }[]

  // Watch time history over time
  watchTimeHistory: {
    month: string
    minutes: number
  }[]

  // Episodes watched history over time
  episodesHistory: {
    month: string
    episodes: number
  }[]

  // Recent activity
  recentActivity: {
    showTitle: string
    status: string
    updatedAt: string
    episodesWatched: number
  }[]

  // Additional insights
  ratingsCount: number
  reviewsCount: number
  completedShows: number
  currentlyWatching: number
}

export function useUserStats(userId: string) {
  return useQuery(
    ['user-stats', userId],
    async () => {
      const { data } = await api.get<UserStats>(`/analytics/user-stats/${userId}`)
      return data
    },
    {
      enabled: !!userId,
      staleTime: 5 * 60 * 1000, // 5 minutes
      cacheTime: 10 * 60 * 1000, // 10 minutes
    }
  )
}
