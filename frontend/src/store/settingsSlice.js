import { createSlice, createSelector } from '@reduxjs/toolkit'

export const SETTINGS_STORAGE_KEY = 'pulsecheck_settings_v1'

export const DEFAULT_NOTIFICATION_PREFERENCES = {
  monitor_down: true,
  monitor_recovered: true,
  performance_degradation: true,
  incident_created: true,
  incident_resolved: true,
  system_update: true,
}

function loadSettingsFromStorage() {
  const empty = { preferencesByUser: {}, profilesByUser: {} }
  if (typeof window === 'undefined') return empty
  try {
    const raw = window.localStorage?.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return empty
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') return empty
    return {
      preferencesByUser:
        parsed.preferencesByUser && typeof parsed.preferencesByUser === 'object'
          ? parsed.preferencesByUser
          : {},
      profilesByUser:
        parsed.profilesByUser && typeof parsed.profilesByUser === 'object'
          ? parsed.profilesByUser
          : {},
    }
  } catch {
    return empty
  }
}

const initialState = loadSettingsFromStorage()

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    saveNotificationPreferences: (state, action) => {
      const { ownerId, preferences } = action.payload || {}
      if (!ownerId || !preferences || typeof preferences !== 'object') return

      state.preferencesByUser[ownerId] = {
        ...DEFAULT_NOTIFICATION_PREFERENCES,
        ...Object.keys(DEFAULT_NOTIFICATION_PREFERENCES).reduce((acc, key) => {
          if (typeof preferences[key] === 'boolean') {
            acc[key] = preferences[key]
          }
          return acc
        }, {}),
      }
    },
    resetNotificationPreferences: (state, action) => {
      const ownerId =
        typeof action.payload === 'string'
          ? action.payload
          : action.payload?.ownerId
      if (!ownerId) return

      state.preferencesByUser[ownerId] = {
        ...DEFAULT_NOTIFICATION_PREFERENCES,
      }
    },
    saveUserProfileSettings: (state, action) => {
      const { ownerId, name, displayName } = action.payload || {}
      if (!ownerId || !String(name || '').trim()) return

      state.profilesByUser[ownerId] = {
        name: String(name).trim(),
        displayName: String(displayName || '').trim(),
        updatedAt: new Date().toISOString(),
      }
    },
  },
})

export const {
  saveNotificationPreferences,
  resetNotificationPreferences,
  saveUserProfileSettings,
} = settingsSlice.actions

const selectSettingsState = (state) => state.settings
const selectAuthUserId = (state) => state.auth?.user?.id || null

export const selectNotificationPreferences = createSelector(
  [selectSettingsState, selectAuthUserId],
  (settings, userId) => {
    if (!userId) return { ...DEFAULT_NOTIFICATION_PREFERENCES }
    const saved = settings?.preferencesByUser?.[userId]
    return saved
      ? { ...DEFAULT_NOTIFICATION_PREFERENCES, ...saved }
      : { ...DEFAULT_NOTIFICATION_PREFERENCES }
  }
)

export const selectSavedProfileByUserId = (userId) => (state) =>
  userId ? state.settings?.profilesByUser?.[userId] || null : null

export default settingsSlice.reducer
