import { createSlice, createSelector } from '@reduxjs/toolkit'
import { INITIAL_NOTIFICATIONS } from '../data/notificationsData.js'
import { DEMO_USER_ID } from '../services/authService.js'

export const NOTIFICATIONS_STORAGE_KEY = 'pulsecheck_notifications_v1'

function normalizeNotification(item) {
  return {
    relatedMonitorId: null,
    relatedIncidentId: null,
    read: false,
    ...item,
    ownerId: item.ownerId || DEMO_USER_ID,
  }
}

function loadNotificationsFromStorage() {
  if (typeof window === 'undefined') return INITIAL_NOTIFICATIONS
  try {
    const raw = window.localStorage.getItem(NOTIFICATIONS_STORAGE_KEY)
    if (!raw) return INITIAL_NOTIFICATIONS
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return INITIAL_NOTIFICATIONS
    return parsed.map(normalizeNotification)
  } catch {
    return INITIAL_NOTIFICATIONS
  }
}

function extractIdAndOwner(payload) {
  if (typeof payload === 'string') {
    return { id: payload, ownerId: null }
  }
  return { id: payload?.id, ownerId: payload?.ownerId || null }
}

const initialState = {
  items: loadNotificationsFromStorage(),
}

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    seedNotifications: (state, action) => {
      const { ownerId, items } = action.payload || {}
      if (!ownerId || !Array.isArray(items) || items.length === 0) return
      const existingIds = new Set(state.items.map((item) => item.id))
      const toInsert = items
        .filter((item) => item && item.id && item.ownerId === ownerId && !existingIds.has(item.id))
      if (toInsert.length > 0) {
        state.items.push(...toInsert)
      }
    },
    addNotification: (state, action) => {
      const payload = action.payload || {}
      if (!payload.ownerId || !payload.title?.trim()) return

      const newNotification = {
        id: payload.id || `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ownerId: payload.ownerId,
        type: payload.type || 'system_update',
        title: payload.title.trim(),
        description: payload.description?.trim() || '',
        relatedMonitorId: payload.relatedMonitorId || null,
        relatedIncidentId: payload.relatedIncidentId || null,
        timestamp: payload.timestamp || new Date().toISOString(),
        read: Boolean(payload.read),
      }
      state.items.unshift(newNotification)
    },
    markNotificationAsRead: (state, action) => {
      const { id, ownerId } = extractIdAndOwner(action.payload)
      if (!ownerId) return
      const notification = state.items.find(
        (item) => item.id === id && item.ownerId === ownerId
      )
      if (notification) {
        notification.read = true
      }
    },
    markAllNotificationsAsRead: (state, action) => {
      const ownerId =
        typeof action.payload === 'string'
          ? action.payload
          : action.payload?.ownerId
      if (!ownerId) return

      for (const item of state.items) {
        if (item.ownerId === ownerId && !item.read) {
          item.read = true
        }
      }
    },
    deleteNotification: (state, action) => {
      const { id, ownerId } = extractIdAndOwner(action.payload)
      if (!ownerId) return
      state.items = state.items.filter(
        (item) => !(item.id === id && item.ownerId === ownerId)
      )
    },
  },
})

export const {
  seedNotifications,
  addNotification,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} = notificationsSlice.actions

export const selectAllNotifications = (state) => state.notifications.items
const selectAuthUserId = (state) => state.auth?.user?.id || null

export const selectNotifications = createSelector(
  [selectAllNotifications, selectAuthUserId],
  (items, userId) => {
    if (!userId) return []
    return items
      .filter((item) => item.ownerId === userId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  }
)

export const selectUnreadNotificationCount = createSelector(
  [selectNotifications],
  (items) => items.filter((item) => !item.read).length
)

export default notificationsSlice.reducer
