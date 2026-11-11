import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { FullPageLoader } from '../components/ui/FullPageLoader'
import { getRedirectTarget } from './redirect'

// Wraps /login and /signup: a logged-in user goes back to where they were headed
export function RedirectIfAuthenticated() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <FullPageLoader />
  if (status === 'authenticated') return <Navigate to={getRedirectTarget(location.state)} replace />
  return <Outlet />
}
