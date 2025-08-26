import { useQuery, useMutation, useQueryClient } from 'react-query'
import watchlistApi, { 
  WatchlistItem, 
  AddToWatchlistData, 
  UpdateWatchlistData, 
  WatchlistStats 
} from '../utils/watchlistApi'

export function useWatchlist(status?: string, page: number = 1, limit: number = 20) {
  return useQuery(
    ['watchlist', status, page, limit],
    () => watchlistApi.getWatchlist(status, page, limit),
    {
      keepPreviousData: true,
      staleTime: 2 * 60 * 1000, // 2 minutes
    }
  )
}

export function useWatchlistStats() {
  return useQuery(
    ['watchlist', 'stats'],
    () => watchlistApi.getWatchlistStats(),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  )
}

export function useWatchlistByStatus(status: 'watching' | 'completed' | 'on-hold' | 'dropped' | 'plan-to-watch') {
  return useQuery(
    ['watchlist', 'status', status],
    () => watchlistApi.getWatchlistByStatus(status),
    {
      staleTime: 2 * 60 * 1000, // 2 minutes
    }
  )
}

export function useAddToWatchlist() {
  const queryClient = useQueryClient()
  
  return useMutation(
    (data: AddToWatchlistData) => watchlistApi.addToWatchlist(data),
    {
      onSuccess: () => {
        // Invalidate and refetch watchlist queries
        queryClient.invalidateQueries(['watchlist'])
        queryClient.invalidateQueries(['watchlist', 'stats'])
      },
    }
  )
}

export function useUpdateWatchlistItem() {
  const queryClient = useQueryClient()
  
  return useMutation(
    ({ itemId, data }: { itemId: string; data: UpdateWatchlistData }) =>
      watchlistApi.updateWatchlistItem(itemId, data),
    {
      onSuccess: () => {
        // Invalidate and refetch watchlist queries
        queryClient.invalidateQueries(['watchlist'])
        queryClient.invalidateQueries(['watchlist', 'stats'])
      },
    }
  )
}

export function useRemoveFromWatchlist() {
  const queryClient = useQueryClient()
  
  return useMutation(
    (itemId: string) => watchlistApi.removeFromWatchlist(itemId),
    {
      onSuccess: () => {
        // Invalidate and refetch watchlist queries
        queryClient.invalidateQueries(['watchlist'])
        queryClient.invalidateQueries(['watchlist', 'stats'])
      },
    }
  )
}

export function useMarkEpisodeWatched() {
  const queryClient = useQueryClient()
  
  return useMutation(
    ({ itemId, episodeNumber }: { itemId: string; episodeNumber: number }) =>
      watchlistApi.markEpisodeWatched(itemId, episodeNumber),
    {
      onSuccess: () => {
        // Invalidate and refetch watchlist queries
        queryClient.invalidateQueries(['watchlist'])
        queryClient.invalidateQueries(['watchlist', 'stats'])
      },
    }
  )
}

export function useSearchWatchlist() {
  return useQuery(
    ['watchlist', 'search'],
    () => watchlistApi.searchWatchlist('', undefined),
    {
      enabled: false, // Don't run automatically
      staleTime: 1 * 60 * 1000, // 1 minute
    }
  )
}
