import { configureStore } from '@reduxjs/toolkit'
import monitorsReducer, {
  MONITORS_STORAGE_KEY,
  seedMonitors,
} from './monitorsSlice'
import incidentsReducer, {
  INCIDENTS_STORAGE_KEY,
  seedIncidents,
} from './incidentsSlice'
import notificationsReducer, {
  NOTIFICATIONS_STORAGE_KEY,
  seedNotifications,
} from './notificationsSlice'
import settingsReducer, { SETTINGS_STORAGE_KEY } from './settingsSlice'
import authReducer, { persistTabAuthState, updateProfile } from './authSlice'
import { createAuthSyncController } from '../services/authSync'
import { ensureUserDemoData } from '../services/userSeedService'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    monitors: monitorsReducer,
    incidents: incidentsReducer,
    notifications: notificationsReducer,
    settings: settingsReducer,
  },
})

const seedActions = {
  seedMonitors,
  seedIncidents,
  seedNotifications,
}

let isApplyingRemoteAuth = false
let isSeedingUser = false
let previousAuth = store.getState().auth
let previousMonitors = store.getState().monitors.items
let previousIncidents = store.getState().incidents.items
let previousNotifications = store.getState().notifications.items
let previousSettings = store.getState().settings

const authSync = createAuthSyncController({
  store,
  tabId: previousAuth.tabId,
  onRemoteApply: (flag) => {
    isApplyingRemoteAuth = flag
  },
})

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    authSync.destroy()
  })
}

export function destroyStoreSync() {
  authSync.destroy()
}

function applySavedProfileIfNeeded(user) {
  if (!user?.id || isSeedingUser) return
  const savedProfile = store.getState().settings?.profilesByUser?.[user.id]
  if (!savedProfile) return
  if (
    savedProfile.name === user.name &&
    (savedProfile.displayName || '') === (user.displayName || '')
  ) {
    return
  }
  isSeedingUser = true
  try {
    store.dispatch(
      updateProfile({
        name: savedProfile.name,
        displayName: savedProfile.displayName,
      })
    )
  } finally {
    isSeedingUser = false
  }
}

function runUserSeed(userId) {
  if (!userId || isSeedingUser) return
  isSeedingUser = true
  try {
    ensureUserDemoData({
      store,
      userId,
      seedActions,
    })
  } finally {
    isSeedingUser = false
  }
}

store.subscribe(() => {
  const state = store.getState()

  if (state.monitors.items !== previousMonitors) {
    previousMonitors = state.monitors.items
    try {
      window.localStorage.setItem(
        MONITORS_STORAGE_KEY,
        JSON.stringify(previousMonitors)
      )
    } catch {
      // Ignore storage quota or private browsing errors gracefully.
    }
  }

  if (state.incidents.items !== previousIncidents) {
    previousIncidents = state.incidents.items
    try {
      window.localStorage.setItem(
        INCIDENTS_STORAGE_KEY,
        JSON.stringify(previousIncidents)
      )
    } catch {
      // Ignore storage quota or private browsing errors gracefully.
    }
  }

  if (state.notifications.items !== previousNotifications) {
    previousNotifications = state.notifications.items
    try {
      window.localStorage.setItem(
        NOTIFICATIONS_STORAGE_KEY,
        JSON.stringify(previousNotifications)
      )
    } catch {
      // Ignore storage quota or private browsing errors gracefully.
    }
  }

  if (state.settings !== previousSettings) {
    previousSettings = state.settings
    try {
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(previousSettings)
      )
    } catch {
      // Ignore storage quota or private browsing errors gracefully.
    }
  }

  if (
    state.auth.user !== previousAuth.user ||
    state.auth.isAuthenticated !== previousAuth.isAuthenticated ||
    state.auth.rememberMe !== previousAuth.rememberMe
  ) {
    const prevWasAuthenticated = previousAuth.isAuthenticated
    const prevUserId = previousAuth.user?.id || null
    const nextAuth = state.auth
    previousAuth = nextAuth

    if (!isApplyingRemoteAuth) {
      persistTabAuthState(nextAuth, {
        tabId: nextAuth.tabId,
        previousUserId: prevUserId,
        updateRememberedUsers: true,
      })

      // Only broadcast LOGOUT_USER for the specific account signed out in this tab.
      // Never broadcast LOGIN events so separate tabs remain independently authenticated.
      if (prevWasAuthenticated && !nextAuth.isAuthenticated && prevUserId) {
        authSync.broadcastLogout(prevUserId)
      }
    }

    // Apply saved profile override and seed an independent demo dataset once on sign-in / switch.
    if (nextAuth.isAuthenticated && nextAuth.user?.id && nextAuth.user.id !== prevUserId) {
      applySavedProfileIfNeeded(nextAuth.user)
      runUserSeed(nextAuth.user.id)
    }
  }
})

// Also ensure an already-hydrated session has its saved profile and missing demo slices on refresh.
if (previousAuth.isAuthenticated && previousAuth.user?.id) {
  applySavedProfileIfNeeded(previousAuth.user)
  runUserSeed(previousAuth.user.id)
}
