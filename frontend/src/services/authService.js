// Mock authentication service — frontend only.
// Replace these functions with real API calls via src/services/api.js when backend auth is ready.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const MIN_PASSWORD_LENGTH = 8
export const DEMO_USER_ID = 'usr-demo'
export const DEMO_USER_EMAIL = 'demo@pulsecheck.app'

export function buildUserIdFromEmail(email) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  if (!cleanEmail) return DEMO_USER_ID
  if (cleanEmail === DEMO_USER_EMAIL) return DEMO_USER_ID
  return `usr-${cleanEmail.replace(/[^a-z0-9]/g, '-')}`
}

export function validateEmail(email) {
  return EMAIL_REGEX.test(String(email || '').trim())
}

export function getInitials(name, fallback = 'PC') {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return fallback
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

function buildUserNameFromEmail(email) {
  const localPart = String(email || '').split('@')[0] || 'User'
  return localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ')
}

export function sanitizeUser(rawUser) {
  if (!rawUser || typeof rawUser !== 'object') return null
  const name = String(rawUser.name || '').trim() || 'Workspace Admin'
  const email = String(rawUser.email || '').trim().toLowerCase()
  if (!email) return null

  const displayName =
    rawUser.displayName !== undefined && String(rawUser.displayName).trim()
      ? String(rawUser.displayName).trim()
      : ''

  const sanitized = {
    id: String(rawUser.id || buildUserIdFromEmail(email)),
    name,
    displayName,
    email,
    role: String(rawUser.role || 'Administrator'),
    initials: getInitials(displayName || name),
  }

  if (rawUser.createdAt) {
    sanitized.createdAt = String(rawUser.createdAt)
  }

  return sanitized
}

export function validateLoginForm({ email, password }) {
  const errors = {}
  if (!String(email || '').trim()) {
    errors.email = 'Email address is required.'
  } else if (!validateEmail(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!String(password || '')) {
    errors.password = 'Password is required.'
  } else if (String(password).length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  }

  return errors
}

export function validateRegisterForm({
  name,
  email,
  password,
  confirmPassword,
  acceptTerms,
}) {
  const errors = {}
  if (!String(name || '').trim()) {
    errors.name = 'Full name is required.'
  }

  if (!String(email || '').trim()) {
    errors.email = 'Email address is required.'
  } else if (!validateEmail(email)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!String(password || '')) {
    errors.password = 'Password is required.'
  } else if (String(password).length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  }

  if (!String(confirmPassword || '')) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  if (!acceptTerms) {
    errors.acceptTerms = 'You must agree to the terms and conditions.'
  }

  return errors
}

export function validateForgotPasswordForm({ email }) {
  const errors = {}
  if (!String(email || '').trim()) {
    errors.email = 'Email address is required.'
  } else if (!validateEmail(email)) {
    errors.email = 'Enter a valid email address.'
  }
  return errors
}

export function validateResetPasswordForm({ password, confirmPassword }) {
  const errors = {}
  if (!String(password || '')) {
    errors.password = 'New password is required.'
  } else if (String(password).length < MIN_PASSWORD_LENGTH) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
  }

  if (!String(confirmPassword || '')) {
    errors.confirmPassword = 'Please confirm your new password.'
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.'
  }
  return errors
}

export function createMockSession({ name, email, role = 'Administrator' }) {
  const cleanEmail = String(email || '').trim().toLowerCase()
  const resolvedName =
    String(name || '').trim() ||
    (cleanEmail === DEMO_USER_EMAIL
      ? 'Demo Admin'
      : buildUserNameFromEmail(cleanEmail))
  return sanitizeUser({
    id: buildUserIdFromEmail(cleanEmail),
    name: resolvedName,
    email: cleanEmail,
    role,
    createdAt: new Date().toISOString(),
  })
}

function wait(ms = 250) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function loginWithMock({ email, password }) {
  const errors = validateLoginForm({ email, password })
  if (Object.keys(errors).length > 0) {
    throw new Error(Object.values(errors)[0])
  }
  await wait(250)
  return createMockSession({ email })
}

export async function registerWithMock({
  name,
  email,
  password,
  confirmPassword,
  acceptTerms,
}) {
  const errors = validateRegisterForm({
    name,
    email,
    password,
    confirmPassword,
    acceptTerms,
  })
  if (Object.keys(errors).length > 0) {
    throw new Error(Object.values(errors)[0])
  }
  await wait(280)
  return createMockSession({ name, email })
}

export async function requestPasswordResetMock({ email }) {
  const errors = validateForgotPasswordForm({ email })
  if (Object.keys(errors).length > 0) {
    throw new Error(Object.values(errors)[0])
  }
  await wait(250)
  return { email: String(email).trim().toLowerCase() }
}

export async function resetPasswordMock({ password, confirmPassword }) {
  const errors = validateResetPasswordForm({ password, confirmPassword })
  if (Object.keys(errors).length > 0) {
    throw new Error(Object.values(errors)[0])
  }
  await wait(250)
  return { success: true }
}
