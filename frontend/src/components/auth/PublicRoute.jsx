import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import {
  selectIsAuthenticated,
  selectIsAuthInitialized,
} from '../../store/authSlice'
import { resolveSafeRedirect } from './routeUtils'

function PublicRoute({ children }) {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isInitialized = useSelector(selectIsAuthInitialized)
  const location = useLocation()

  // Wait until tab auth hydration finishes before redirecting.
  if (!isInitialized) {
    return null
  }

  if (isAuthenticated) {
    const target = resolveSafeRedirect(location.state?.from, '/dashboard')
    return <Navigate to={target} replace />
  }

  return children || <Outlet />
}

export default PublicRoute
