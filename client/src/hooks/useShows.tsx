import { useQuery, useMutation, useQueryClient } from 'react-query'
import showsApi, { Show, ShowSearchParams, ShowSearchResponse } from '../utils/showsApi'

export function useShows(params: ShowSearchParams = {}) {
  return useQuery(
    ['shows', params],
    () => showsApi.searchShows(params),
    {
      keepPreviousData: true,
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  )
}

export function useShow(id: string) {
  return useQuery(
    ['show', id],
    () => showsApi.getShowById(id),
    {
      enabled: !!id,
      staleTime: 10 * 60 * 1000, // 10 minutes
    }
  )
}

export function usePopularShows(limit: number = 20) {
  return useQuery(
    ['shows', 'popular', limit],
    () => showsApi.getPopularShows(limit),
    {
      staleTime: 15 * 60 * 1000, // 15 minutes
    }
  )
}

export function useShowsByGenre(genre: string, limit: number = 20) {
  return useQuery(
    ['shows', 'genre', genre, limit],
    () => showsApi.getShowsByGenre(genre, limit),
    {
      enabled: !!genre,
      staleTime: 10 * 60 * 1000, // 10 minutes
    }
  )
}

export function useShowsBySeason(season: string, year: number, limit: number = 20) {
  return useQuery(
    ['shows', 'season', season, year, limit],
    () => showsApi.getShowsBySeason(season, year, limit),
    {
      enabled: !!season && !!year,
      staleTime: 10 * 60 * 1000, // 10 minutes
    }
  )
}

export function useRecommendations(showId: string, limit: number = 10) {
  return useQuery(
    ['shows', 'recommendations', showId, limit],
    () => showsApi.getRecommendations(showId, limit),
    {
      enabled: !!showId,
      staleTime: 10 * 60 * 1000, // 10 minutes
    }
  )
}
