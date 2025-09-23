import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function UserGuard({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (user?.isAdmin) {
    return <Navigate to="/admin" replace />
  }

  return <>{children}</>
}
