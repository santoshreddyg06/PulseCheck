import { createSlice } from '@reduxjs/toolkit'
import { sanitizeUser } from '../services/authService.js'

export const TAB_ID_STORAGE_KEY = 'pulsecheck_tab_id_v2'
export const TAB_SESSION_KEY_PREFIX = 'pulsecheck_tab_session_v2:'
export const REMEMBERED_USERS_STORAGE_KEY = 'pulsecheck_remembered_users_v2'
export const LEGACY_AUTH_STORAGE_KEY = 'pulsecheck_auth_v1'

export function getTabSessionKey(tabId) {
  return `${TAB_SESSION_KEY_PREFIX}${tabId}`
}

export function getOrCreateTabId(sessionStorageRef) {
  const storage =
    sessionStorageRef ??
    (typeof window !== 'undefined' ? window.sessionStorage : null)
  if (!storage) return 'tab-ssr'

  try {
    const existing = storage.getItem(TAB_ID_STORAGE_KEY)
    if (existing) return existing
    const generated = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
    storage.setItem(TAB_ID_STORAGE_KEY, generated)
    return generated
  } catch {
    return `tab-ephemeral-${Date.now()}`
  }
}

export function loadPersistedAuth({
  tabId,
  sessionStorageRef,
  localStorageRef,
} = {}) {
  const sessionStorage =
    sessionStorageRef ??
    (typeof window !== 'undefined' ? window.sessionStorage : null)
  const localStorage =
    localStorageRef ??
    (typeof window !== 'undefined' ? window.localStorage : null)

  const resolvedTabId = tabId || getOrCreateTabId(sessionStorage)
  const empty = {
    tabId: resolvedTabId,
    user: null,
    isAuthenticated: false,
    rememberMe: true,
    isInitialized: true,
  }

  if (!sessionStorage) return empty

  try {
    const tabRaw = sessionStorage.getItem(getTabSessionKey(resolvedTabId))
    if (tabRaw) {
      const parsed = JSON.parse(tabRaw)
      const user = sanitizeUser(parsed?.user)
      if (!user || parsed?.isAuthenticated !== true) return empty

      return {
        tabId: resolvedTabId,
        user,
        isAuthenticated: true,
        rememberMe: Boolean(parsed?.rememberMe),
        isInitialized: true,
      }
    }

    // Safely discard deprecated global auth key so separate tabs never collide.
    if (localStorage?.getItem(LEGACY_AUTH_STORAGE_KEY)) {
      localStorage.removeItem(LEGACY_AUTH_STORAGE_KEY)
    }
    if (sessionStorage.getItem(LEGACY_AUTH_STORAGE_KEY)) {
      sessionStorage.removeItem(LEGACY_AUTH_STORAGE_KEY)
    }

    return empty
  } catch {
    return empty
  }
}

export function saveRememberedUser(user, localStorageRef) {
  const storage =
    localStorageRef ??
    (typeof window !== 'undefined' ? window.localStorage : null)
  const safeUser = sanitizeUser(user)
  if (!storage || !safeUser) return

  try {
    const raw = storage.getItem(REMEMBERED_USERS_STORAGE_KEY)
    const map = raw ? JSON.parse(raw) : {}
    const safeMap = map && typeof map === 'object' ? map : {}
    safeMap[safeUser.id] = {
      ...safeUser,
      lastLoginAt: new Date().toISOString(),
    }
    storage.setItem(REMEMBERED_USERS_STORAGE_KEY, JSON.stringify(safeMap))
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function removeRememberedUser(userId, localStorageRef) {
  const storage =
    localStorageRef ??
    (typeof window !== 'undefined' ? window.localStorage : null)
  if (!storage || !userId) return

  try {
    const raw = storage.getItem(REMEMBERED_USERS_STORAGE_KEY)
    if (!raw) return
    const map = JSON.parse(raw)
    if (!map || typeof map !== 'object' || !(userId in map)) return
    delete map[userId]
    if (Object.keys(map).length === 0) {
      storage.removeItem(REMEMBERED_USERS_STORAGE_KEY)
    } else {
      storage.setItem(REMEMBERED_USERS_STORAGE_KEY, JSON.stringify(map))
    }
  } catch {
    // Ignore storage errors gracefully.
  }
}

export function persistTabAuthState(
  authState,
  {
    tabId,
    sessionStorageRef,
    localStorageRef,
    previousUserId = null,
    updateRememberedUsers = true,
  } = {}
) {
  const sessionStorage =
    sessionStorageRef ??
    (typeof window !== 'undefined' ? window.sessionStorage : null)
  const localStorage =
    localStorageRef ??
    (typeof window !== 'undefined' ? window.localStorage : null)
  const resolvedTabId = tabId || authState?.tabId || getOrCreateTabId(sessionStorage)
  const sessionKey = getTabSessionKey(resolvedTabId)

  if (!sessionStorage) return

  try {
    const safeUser = sanitizeUser(authState?.user)
    if (!authState?.isAuthenticated || !safeUser) {
      sessionStorage.removeItem(sessionKey)
      if (updateRememberedUsers && previousUserId) {
        removeRememberedUser(previousUserId, localStorage)
      }
      return
    }

    // Tab-scoped persistence only — zero passwords or tokens, zero cross-tab overwrite.
    sessionStorage.setItem(
      sessionKey,
      JSON.stringify({
        tabId: resolvedTabId,
        user: safeUser,
        isAuthenticated: true,
        rememberMe: Boolean(authState.rememberMe),
      })
    )

    if (updateRememberedUsers) {
      if (authState.rememberMe) {
        saveRememberedUser(safeUser, localStorage)
      } else {
        removeRememberedUser(safeUser.id, localStorage)
      }
    }
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function createInitialAuthState(overrides = {}) {
  const persisted = loadPersistedAuth(overrides)
  return {
    tabId: persisted.tabId,
    user: persisted.user,
    isAuthenticated: persisted.isAuthenticated,
    rememberMe: persisted.rememberMe,
    isInitialized: persisted.isInitialized,
    loading: false,
    error: null,
  }
}

const initialState = createInitialAuthState()

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    initializeAuth: (state, action) => {
      const payload = action.payload || {}
      const user = sanitizeUser(payload.user)
      state.tabId = payload.tabId || state.tabId
      state.user = payload.isAuthenticated && user ? user : null
      state.isAuthenticated = Boolean(payload.isAuthenticated && user)
      state.rememberMe = Boolean(payload.rememberMe ?? state.rememberMe)
      state.isInitialized = true
      state.loading = false
      state.error = null
    },
    authStart: (state) => {
      state.loading = true
      state.error = null
    },
    login: (state, action) => {
      const payload = action.payload || {}
      const user = sanitizeUser(payload.user ?? payload)
      state.loading = false
      state.isInitialized = true
      if (!user) {
        state.error = 'Unable to sign in with the provided account details.'
        state.user = null
        state.isAuthenticated = false
        return
      }
      state.user = user
      state.isAuthenticated = true
      state.rememberMe = payload.rememberMe !== false
      state.error = null
    },
    register: (state, action) => {
      const payload = action.payload || {}
      const user = sanitizeUser(payload.user ?? payload)
      state.loading = false
      state.isInitialized = true
      if (!user) {
        state.error = 'Unable to create account with the provided details.'
        state.user = null
        state.isAuthenticated = false
        return
      }
      state.user = user
      state.isAuthenticated = true
      state.rememberMe = true
      state.error = null
    },
    logout: (state) => {
      state.user = null
      state.isAuthenticated = false
      state.rememberMe = true
      state.isInitialized = true
      state.loading = false
      state.error = null
    },
    updateProfile: (state, action) => {
      if (!state.isAuthenticated || !state.user) return
      const { name, displayName } = action.payload || {}
      const trimmedName = String(name ?? state.user.name).trim()
      if (!trimmedName) return

      const trimmedDisplayName =
        displayName !== undefined
          ? String(displayName).trim()
          : state.user.displayName || ''

      // Email and user ID cannot be modified through profile settings.
      const updated = sanitizeUser({
        ...state.user,
        name: trimmedName,
        displayName: trimmedDisplayName,
      })
      if (updated) {
        state.user = updated
      }
    },
    syncLogoutForUser: (state, action) => {
      const targetUserId = action.payload?.userId
      if (!targetUserId) return
      // Only log out this tab if it is currently authenticated as the SAME user.
      if (state.isAuthenticated && state.user?.id === targetUserId) {
        state.user = null
        state.isAuthenticated = false
        state.rememberMe = true
        state.loading = false
        state.error = null
      }
    },
    authFailure: (state, action) => {
      state.loading = false
      state.isInitialized = true
      state.error = action.payload || 'Authentication failed. Please try again.'
    },
    clearError: (state) => {
      state.error = null
    },
  },
})

export const {
  initializeAuth,
  authStart,
  login,
  register,
  logout,
  updateProfile,
  syncLogoutForUser,
  authFailure,
  clearError,
} = authSlice.actions

export const selectAuth = (state) => state.auth
export const selectCurrentUser = (state) => state.auth.user
export const selectCurrentUserId = (state) => state.auth.user?.id || null
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated
export const selectIsAuthInitialized = (state) => state.auth.isInitialized
export const selectAuthLoading = (state) => state.auth.loading
export const selectAuthError = (state) => state.auth.error

export default authSlice.reducer
