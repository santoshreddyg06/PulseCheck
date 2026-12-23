import { useSelector } from 'react-redux'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import {
  selectIsAuthenticated,
  selectIsAuthInitialized,
} from '../../store/authSlice'

function ProtectedRoute({ children }) {
  const isAuthenticated = useSelector(selectIsAuthenticated)
  const isInitialized = useSelector(selectIsAuthInitialized)
  const location = useLocation()

  // Wait until tab auth hydration finishes before redirecting.
  if (!isInitialized) {
    return null
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    )
  }

  return children || <Outlet />
}

export default ProtectedRoute
