import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  sanitizeUser,
  validateLoginForm,
  validateRegisterForm,
  validateForgotPasswordForm,
  validateResetPasswordForm,
  createMockSession,
} from '../services/authService.js'
import authReducer, {
  authStart,
  login,
  register,
  logout,
  syncLogoutForUser,
  authFailure,
  clearError,
} from './authSlice.js'
import { resolveSafeRedirect, isAuthPath } from '../components/auth/routeUtils.js'

describe('Auth validation helpers', () => {
  it('validates login email and minimum 8-char password', () => {
    assert.ok(validateLoginForm({ email: '', password: '' }).email)
    assert.ok(validateLoginForm({ email: 'not-an-email', password: 'short' }).email)
    assert.ok(validateLoginForm({ email: 'dev@pulsecheck.app', password: 'short' }).password)
    assert.deepEqual(
      validateLoginForm({ email: 'dev@pulsecheck.app', password: 'password123' }),
      {}
    )
  })

  it('validates registration fields, matching passwords, and terms checkbox', () => {
    const errors = validateRegisterForm({
      name: '',
      email: 'bad',
      password: '123',
      confirmPassword: '456',
      acceptTerms: false,
    })
    assert.ok(errors.name)
    assert.ok(errors.email)
    assert.ok(errors.password)
    assert.ok(errors.confirmPassword)
    assert.ok(errors.acceptTerms)

    assert.deepEqual(
      validateRegisterForm({
        name: 'Santosh Kumar',
        email: 'santosh@pulsecheck.app',
        password: 'password123',
        confirmPassword: 'password123',
        acceptTerms: true,
      }),
      {}
    )
  })

  it('validates forgot and reset password forms', () => {
    assert.ok(validateForgotPasswordForm({ email: '' }).email)
    assert.deepEqual(validateForgotPasswordForm({ email: 'a@b.co' }), {})

    assert.ok(validateResetPasswordForm({ password: 'short', confirmPassword: 'x' }).password)
    assert.ok(
      validateResetPasswordForm({ password: 'password123', confirmPassword: 'different123' })
        .confirmPassword
    )
    assert.deepEqual(
      validateResetPasswordForm({ password: 'password123', confirmPassword: 'password123' }),
      {}
    )
  })

  it('strips passwords and unexpected fields in sanitizeUser', () => {
    const safe = sanitizeUser({
      id: 'usr-1',
      name: 'Ada Lovelace',
      email: 'ADA@EXAMPLE.COM',
      password: 'secret-password',
      token: 'secret-token',
    })
    assert.equal(safe.email, 'ada@example.com')
    assert.equal(safe.initials, 'AL')
    assert.equal('password' in safe, false)
    assert.equal('token' in safe, false)
  })
})

describe('authSlice reducers & route redirect safety', () => {
  const emptyState = {
    tabId: 'tab-test-1',
    user: null,
    isAuthenticated: false,
    rememberMe: true,
    isInitialized: true,
    loading: false,
    error: null,
  }

  it('handles login, clearError, authFailure, and logout without storing password', () => {
    let state = authReducer(emptyState, authStart())
    assert.equal(state.loading, true)

    const user = createMockSession({ email: 'ops@pulsecheck.app' })
    state = authReducer(
      state,
      login({ user: { ...user, password: 'never-store-this' }, rememberMe: false })
    )
    assert.equal(state.isAuthenticated, true)
    assert.equal(state.isInitialized, true)
    assert.equal(state.loading, false)
    assert.equal(state.rememberMe, false)
    assert.equal(state.user.email, 'ops@pulsecheck.app')
    assert.equal('password' in state.user, false)

    state = authReducer(state, authFailure('Invalid credentials'))
    assert.equal(state.error, 'Invalid credentials')
    state = authReducer(state, clearError())
    assert.equal(state.error, null)

    state = authReducer(state, logout())
    assert.equal(state.isAuthenticated, false)
    assert.equal(state.user, null)
    assert.equal(state.error, null)
  })

  it('handles register reducer cleanly', () => {
    const user = createMockSession({ name: 'Grace Hopper', email: 'grace@pulsecheck.app' })
    const state = authReducer(emptyState, register({ user }))
    assert.equal(state.isAuthenticated, true)
    assert.equal(state.user.name, 'Grace Hopper')
    assert.equal(state.user.initials, 'GH')
    assert.equal(state.rememberMe, true)
  })

  it('syncLogoutForUser only logs out matching userId', () => {
    const alice = createMockSession({ email: 'alice@gmail.com' })
    const bob = createMockSession({ email: 'bob@gmail.com' })
    const aliceState = authReducer(emptyState, login({ user: alice }))

    const ignored = authReducer(aliceState, syncLogoutForUser({ userId: bob.id }))
    assert.equal(ignored.isAuthenticated, true)
    assert.equal(ignored.user.id, alice.id)

    const cleared = authReducer(aliceState, syncLogoutForUser({ userId: alice.id }))
    assert.equal(cleared.isAuthenticated, false)
    assert.equal(cleared.user, null)
  })

  it('prevents redirect loops in resolveSafeRedirect', () => {
    assert.equal(isAuthPath('/login'), true)
    assert.equal(isAuthPath('/register'), true)
    assert.equal(isAuthPath('/forgot-password'), true)
    assert.equal(isAuthPath('/reset-password'), true)
    assert.equal(isAuthPath('/dashboard'), false)

    assert.equal(resolveSafeRedirect({ pathname: '/login' }), '/dashboard')
    assert.equal(resolveSafeRedirect({ pathname: '/register' }), '/dashboard')
    assert.equal(resolveSafeRedirect({ pathname: '//evil.com' }), '/dashboard')
    assert.equal(resolveSafeRedirect(null), '/dashboard')
    assert.equal(
      resolveSafeRedirect({ pathname: '/incidents/INC-104', search: '?tab=timeline' }),
      '/incidents/INC-104?tab=timeline'
    )
  })
})
