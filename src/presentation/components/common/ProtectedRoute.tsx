import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'

import { useAuth } from '@/application/context'

interface ProtectedRouteProps {
  children: ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated } = useAuth()

  console.log('isAuthenticated', isAuthenticated)
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />
  }

  return children
}
