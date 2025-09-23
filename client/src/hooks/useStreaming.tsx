import { useQuery } from '@tanstack/react-query'
import api from '../utils/api'

export interface StreamingService {
  provider: string
  providerId: number
  logoPath: string
  type: 'streaming' | 'rental' | 'purchase'
  availableIn: string[]
  link?: string
}

export interface StreamingData {
  id: number
  type: 'movie' | 'tv'
  streamingServices: StreamingService[]
  link?: string
}

export function useStreamingServices(tmdbId: number, mediaType: 'movie' | 'tv') {
  return useQuery(
    ['streaming', tmdbId, mediaType],
    async () => {
      const { data } = await api.get<StreamingData>(`/tmdb/${mediaType}/${tmdbId}/watch/providers`)
      return data
    },
    {
      enabled: !!tmdbId && !!mediaType,
      staleTime: 24 * 60 * 60 * 1000, // 24 hours
      cacheTime: 24 * 60 * 60 * 1000, // 24 hours
    }
  )
}

export function useStreamingProviders() {
  return useQuery(
    ['streaming-providers'],
    async () => {
      const { data } = await api.get<{
        providers: Array<{
          id: number
          name: string
          logoPath: string
          displayPriorities: Record<string, number>
        }>
      }>('/tmdb/watch/providers')
      return data.providers
    },
    {
      staleTime: 7 * 24 * 60 * 60 * 1000, // 7 days
      cacheTime: 7 * 24 * 60 * 60 * 1000, // 7 days
    }
  )
}
