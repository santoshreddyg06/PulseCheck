import { createSlice, createSelector } from '@reduxjs/toolkit'
import { MONITORS } from '../data/monitoringData'
import { DEMO_USER_ID } from '../services/authService.js'

export const MONITORS_STORAGE_KEY = 'pulsecheck_monitors_v1'

function normalizeMonitor(item) {
  return {
    type: 'API',
    timeout: 10,
    expectedStatus: 200,
    threshold: 500,
    ...item,
    // Assign legacy persisted records without ownerId to the designated demo account.
    ownerId: item.ownerId || DEMO_USER_ID,
  }
}

function loadMonitorsFromStorage() {
  if (typeof window === 'undefined') return MONITORS
  try {
    const raw = window.localStorage.getItem(MONITORS_STORAGE_KEY)
    if (!raw) return MONITORS
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return MONITORS
    return parsed.map(normalizeMonitor)
  } catch {
    return MONITORS
  }
}

function extractIdAndOwner(payload) {
  if (typeof payload === 'string') {
    return { id: payload, ownerId: null }
  }
  return { id: payload?.id, ownerId: payload?.ownerId || null }
}

const initialState = {
  items: loadMonitorsFromStorage(),
}

const monitorsSlice = createSlice({
  name: 'monitors',
  initialState,
  reducers: {
    seedMonitors: (state, action) => {
      const { ownerId, items } = action.payload || {}
      if (!ownerId || !Array.isArray(items) || items.length === 0) return
      const existingIds = new Set(state.items.map((item) => item.id))
      const toInsert = items
        .filter((item) => item && item.id && item.ownerId === ownerId && !existingIds.has(item.id))
      if (toInsert.length > 0) {
        state.items.push(...toInsert)
      }
    },
    addMonitor: (state, action) => {
      const {
        ownerId,
        name,
        url,
        type,
        method,
        interval,
        timeout,
        expectedStatus,
        threshold,
      } = action.payload || {}

      if (!ownerId || !name?.trim() || !url?.trim()) return

      const newMonitor = {
        id: `mon-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ownerId,
        name: name.trim(),
        url: url.trim(),
        type: type || 'API',
        method: method || 'GET',
        status: 'pending',
        previousStatus: 'pending',
        uptime: '—',
        latencyMs: null,
        latency: '—',
        interval: Number(interval) || 5,
        timeout: Number(timeout) || 10,
        expectedStatus: Number(expectedStatus) || 200,
        threshold: Number(threshold) || 500,
        lastChecked: 'Awaiting first check',
        ticks: Array.from({ length: 24 }, () => 'pending'),
      }

      state.items.unshift(newMonitor)
    },
    updateMonitor: (state, action) => {
      const {
        id,
        ownerId,
        name,
        url,
        type,
        method,
        interval,
        timeout,
        expectedStatus,
        threshold,
      } = action.payload || {}

      if (!ownerId) return
      const monitor = state.items.find(
        (item) => item.id === id && item.ownerId === ownerId
      )
      if (!monitor) return

      monitor.name = name.trim()
      monitor.url = url.trim()
      monitor.type = type || monitor.type
      monitor.method = method || monitor.method
      monitor.interval = Number(interval) || monitor.interval
      monitor.timeout = Number(timeout) || monitor.timeout
      monitor.expectedStatus = Number(expectedStatus) || monitor.expectedStatus
      monitor.threshold = Number(threshold) || monitor.threshold
    },
    pauseMonitor: (state, action) => {
      const { id, ownerId } = extractIdAndOwner(action.payload)
      if (!ownerId) return
      const monitor = state.items.find(
        (item) => item.id === id && item.ownerId === ownerId
      )
      if (!monitor || monitor.status === 'paused') return

      monitor.previousStatus = monitor.status
      monitor.previousLatency = monitor.latency
      monitor.previousLatencyMs = monitor.latencyMs
      monitor.previousUptime = monitor.uptime
      monitor.previousLastChecked = monitor.lastChecked
      monitor.previousTicks = monitor.ticks

      monitor.status = 'paused'
      monitor.lastChecked = 'Paused'
      monitor.latency = '—'
      monitor.latencyMs = null
      monitor.uptime = '—'
      monitor.ticks = monitor.ticks.map(() => 'paused')
    },
    resumeMonitor: (state, action) => {
      const { id, ownerId } = extractIdAndOwner(action.payload)
      if (!ownerId) return
      const monitor = state.items.find(
        (item) => item.id === id && item.ownerId === ownerId
      )
      if (!monitor || monitor.status !== 'paused') return

      const restoredStatus =
        monitor.previousStatus && monitor.previousStatus !== 'paused'
          ? monitor.previousStatus
          : 'operational'

      monitor.status = restoredStatus
      monitor.latency =
        monitor.previousLatency || (restoredStatus === 'pending' ? '—' : 'Pending')
      monitor.latencyMs = monitor.previousLatencyMs ?? null
      monitor.uptime =
        monitor.previousUptime || (restoredStatus === 'pending' ? '—' : '100.00%')
      monitor.lastChecked =
        restoredStatus === 'pending' ? 'Awaiting first check' : 'Resumed (mock)'
      monitor.ticks =
        monitor.previousTicks ||
        Array.from({ length: 24 }, () =>
          restoredStatus === 'pending' ? 'pending' : 'up'
        )
    },
    deleteMonitor: (state, action) => {
      const { id, ownerId } = extractIdAndOwner(action.payload)
      if (!ownerId) return
      state.items = state.items.filter(
        (item) => !(item.id === id && item.ownerId === ownerId)
      )
    },
  },
})

export const {
  seedMonitors,
  addMonitor,
  updateMonitor,
  pauseMonitor,
  resumeMonitor,
  deleteMonitor,
} = monitorsSlice.actions

export const selectAllMonitors = (state) => state.monitors.items
const selectAuthUserId = (state) => state.auth?.user?.id || null

export const selectMonitors = createSelector(
  [selectAllMonitors, selectAuthUserId],
  (items, userId) => {
    if (!userId) return []
    return items.filter((item) => item.ownerId === userId)
  }
)

export default monitorsSlice.reducer
