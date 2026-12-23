import { createSlice, createSelector } from '@reduxjs/toolkit'
import { INCIDENTS } from '../data/monitoringData'
import { calculateIncidentStats } from '../utils/metrics.js'
import { DEMO_USER_ID } from '../services/authService.js'

export const INCIDENTS_STORAGE_KEY = 'pulsecheck_incidents_v1'

function normalizeIncident(item) {
  return {
    ...item,
    // Assign legacy persisted records without ownerId to the designated demo account.
    ownerId: item.ownerId || DEMO_USER_ID,
  }
}

function loadIncidentsFromStorage() {
  if (typeof window === 'undefined') return INCIDENTS
  try {
    const raw = window.localStorage.getItem(INCIDENTS_STORAGE_KEY)
    if (!raw) return INCIDENTS
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return INCIDENTS
    return parsed.map(normalizeIncident)
  } catch {
    return INCIDENTS
  }
}

function createEvent(type, label, detail) {
  return {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    label,
    detail,
    timestamp: new Date().toISOString(),
  }
}

function formatDurationSince(startedAt, endedAt) {
  const start = new Date(startedAt).getTime()
  const end = new Date(endedAt).getTime()
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) {
    return '1 min'
  }
  const minutes = Math.max(1, Math.round((end - start) / 60000))
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  return remainder > 0 ? `${hours}h ${remainder}m` : `${hours}h`
}

const initialState = {
  items: loadIncidentsFromStorage(),
}

const incidentsSlice = createSlice({
  name: 'incidents',
  initialState,
  reducers: {
    seedIncidents: (state, action) => {
      const { ownerId, items } = action.payload || {}
      if (!ownerId || !Array.isArray(items) || items.length === 0) return
      const existingIds = new Set(state.items.map((item) => item.id))
      const toInsert = items
        .filter((item) => item && item.id && item.ownerId === ownerId && !existingIds.has(item.id))
      if (toInsert.length > 0) {
        state.items.push(...toInsert)
      }
    },
    addIncident: (state, action) => {
      const payload = action.payload || {}
      if (!payload.ownerId || !payload.title?.trim()) return

      const now = new Date().toISOString()
      const newIncident = {
        id: payload.id || `INC-${Math.floor(200 + Math.random() * 799)}`,
        ownerId: payload.ownerId,
        title: payload.title.trim(),
        description: payload.description?.trim() || '',
        monitorId: payload.monitorId || null,
        monitorName: payload.monitorName || 'Unknown monitor',
        monitorUrl: payload.monitorUrl || '',
        status: payload.status || 'open',
        severity: payload.severity || 'major',
        startedAt: payload.startedAt || now,
        resolvedAt: null,
        duration: payload.duration || 'Just started',
        responseTime: payload.responseTime || '—',
        httpStatus: payload.httpStatus || 'Unknown',
        rootCause:
          payload.rootCause || 'Mock analysis pending further investigation.',
        resolution: '',
        timeline: payload.timeline || [
          createEvent('detected', 'Incident detected', payload.title.trim()),
        ],
      }
      state.items.unshift(newIncident)
    },
    updateIncident: (state, action) => {
      const { id, ownerId, ...updates } = action.payload || {}
      if (!ownerId) return
      const incident = state.items.find(
        (item) => item.id === id && item.ownerId === ownerId
      )
      if (!incident) return
      // Never allow reassigning ownerId via generic update.
      delete updates.ownerId
      Object.assign(incident, updates)
    },
    updateIncidentStatus: (state, action) => {
      const { id, ownerId, status, note } = action.payload || {}
      if (!ownerId) return
      const incident = state.items.find(
        (item) => item.id === id && item.ownerId === ownerId
      )
      if (!incident || incident.status === status) return

      incident.status = status
      if (status === 'investigating') {
        incident.timeline.push(
          createEvent(
            'investigating',
            'Marked as investigating',
            note || 'Incident moved to active investigation.'
          )
        )
      } else if (status === 'open') {
        incident.resolvedAt = null
        incident.timeline.push(
          createEvent(
            'reopened',
            'Status updated to open',
            note || 'Incident returned to open status.'
          )
        )
      } else if (status === 'resolved') {
        const now = new Date().toISOString()
        incident.resolvedAt = now
        incident.duration = formatDurationSince(incident.startedAt, now)
        incident.timeline.push(
          createEvent(
            'resolved',
            'Incident resolved',
            note || 'Incident marked as resolved.'
          )
        )
      }
    },
    resolveIncident: (state, action) => {
      const payload = action.payload || {}
      if (!payload.ownerId) return
      const incident = state.items.find(
        (item) => item.id === payload.id && item.ownerId === payload.ownerId
      )
      if (!incident || incident.status === 'resolved') return

      const now = new Date().toISOString()
      const resolutionText =
        payload.resolution?.trim() ||
        'Marked as resolved manually in mock monitoring mode.'

      incident.status = 'resolved'
      incident.resolvedAt = now
      incident.duration = formatDurationSince(incident.startedAt, now)
      incident.resolution = resolutionText
      incident.timeline.push(
        createEvent('resolved', 'Incident resolved', resolutionText)
      )
    },
    reopenIncident: (state, action) => {
      const payload = action.payload || {}
      if (!payload.ownerId) return
      const incident = state.items.find(
        (item) => item.id === payload.id && item.ownerId === payload.ownerId
      )
      if (!incident || incident.status !== 'resolved') return

      incident.status = 'open'
      incident.resolvedAt = null
      incident.duration = `${incident.duration.replace(' (ongoing)', '')} (reopened)`
      incident.timeline.push(
        createEvent(
          'reopened',
          'Incident reopened',
          payload.note?.trim() || 'Incident reopened for further review.'
        )
      )
    },
  },
})

export const {
  seedIncidents,
  addIncident,
  updateIncident,
  updateIncidentStatus,
  resolveIncident,
  reopenIncident,
} = incidentsSlice.actions

export const selectAllIncidents = (state) => state.incidents.items
const selectAuthUserId = (state) => state.auth?.user?.id || null

export const selectIncidents = createSelector(
  [selectAllIncidents, selectAuthUserId],
  (items, userId) => {
    if (!userId) return []
    return items.filter((item) => item.ownerId === userId)
  }
)

export const selectIncidentById = (incidentId) =>
  createSelector([selectIncidents], (items) =>
    items.find((item) => item.id === incidentId)
  )

export const selectIncidentStats = createSelector([selectIncidents], (items) =>
  calculateIncidentStats(items)
)

export default incidentsSlice.reducer
