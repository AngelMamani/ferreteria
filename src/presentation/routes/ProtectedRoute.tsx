import { Navigate, useLocation } from 'react-router-dom'
import { LoadingSpinner } from '@presentation/components/ui/LoadingSpinner.tsx'
import { useAuth } from '@presentation/hooks/useAuth.ts'
import { ROUTES } from '@shared/constants/security.constants.ts'

interface ProtectedRouteProps {
  children: React.ReactNode
  permission?: string
}

export function ProtectedRoute({ children, permission }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, hasPermission } = useAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <LoadingSpinner size="lg" label="Verificando sesión..." />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  if (permission && !hasPermission(permission)) {
    return <Navigate to={ROUTES.DASHBOARD} replace />
  }

  return <>{children}</>
}
