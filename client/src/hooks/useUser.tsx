import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import authApi, { User } from '../utils/authApi'

export function useCurrentUser() {
  return useQuery(
    ['user', 'current'],
    () => authApi.getCurrentUser(),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: false, // Don't retry if user is not authenticated
    }
  )
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()
  
  return useMutation(
    (data: Partial<User>) => authApi.updateProfile(data),
    {
      onSuccess: (response) => {
        if (response.success && response.data) {
          // Update the current user query
          queryClient.setQueryData(['user', 'current'], response)
          
          // Also update the user in localStorage
          localStorage.setItem('user', JSON.stringify(response.data))
        }
      },
    }
  )
}

export function useRefreshToken() {
  const queryClient = useQueryClient()
  
  return useMutation(
    () => authApi.refreshToken(),
    {
      onSuccess: (response) => {
        if (response.success && response.data) {
          // Update the token in localStorage
          localStorage.setItem('token', response.data.token)
          
          // Invalidate queries to refetch with new token
          queryClient.invalidateQueries()
        }
      },
    }
  )
}

