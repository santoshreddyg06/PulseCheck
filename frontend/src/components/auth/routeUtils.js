export const AUTH_PATHS = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
]

export function isAuthPath(pathname = '') {
  return AUTH_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))
}

export function resolveSafeRedirect(fromLocation, fallback = '/dashboard') {
  if (!fromLocation || typeof fromLocation !== 'object') {
    return fallback
  }

  const pathname = String(fromLocation.pathname || '')
  if (!pathname || !pathname.startsWith('/') || pathname.startsWith('//') || isAuthPath(pathname)) {
    return fallback
  }

  const search = String(fromLocation.search || '')
  const hash = String(fromLocation.hash || '')
  return `${pathname}${search}${hash}`
}
