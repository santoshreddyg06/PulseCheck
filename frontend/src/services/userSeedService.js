// Per-user mock demo dataset initialization (frontend only).
// Clones template datasets once per user with ownerId and remapped relationship IDs.
import { MONITORS, INCIDENTS } from '../data/monitoringData.js'
import { INITIAL_NOTIFICATIONS } from '../data/notificationsData.js'
import { DEMO_USER_ID } from './authService.js'

export const SEEDED_USERS_STORAGE_KEY = 'pulsecheck_seeded_users_v1'

function shortHash(value) {
  let hash = 2166136261
  const str = String(value || '')
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return (hash >>> 0).toString(36).slice(0, 6)
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value))
}

export function buildUserSeedDataset(userId) {
  if (!userId) {
    return { monitors: [], incidents: [], notifications: [] }
  }

  const isDemo = userId === DEMO_USER_ID
  const suffix = isDemo ? '' : `-${shortHash(userId)}`

  const monitorIdMap = new Map()
  const incidentIdMap = new Map()

  for (const template of MONITORS) {
    monitorIdMap.set(template.id, isDemo ? template.id : `${template.id}${suffix}`)
  }
  for (const template of INCIDENTS) {
    incidentIdMap.set(template.id, isDemo ? template.id : `${template.id}${suffix}`)
  }

  const monitors = MONITORS.map((template) => {
    const newId = monitorIdMap.get(template.id)
    let issue = template.issue
    if (!isDemo && typeof issue === 'string') {
      for (const [oldIncId, newIncId] of incidentIdMap.entries()) {
        if (issue.includes(oldIncId)) {
          issue = issue.replaceAll(oldIncId, newIncId)
        }
      }
    }
    return {
      ...deepClone(template),
      id: newId,
      ownerId: userId,
      ...(issue !== undefined ? { issue } : {}),
    }
  })

  const incidents = INCIDENTS.map((template) => {
    const newId = incidentIdMap.get(template.id)
    const mappedMonitorId = template.monitorId
      ? monitorIdMap.get(template.monitorId) || template.monitorId
      : null

    return {
      ...deepClone(template),
      id: newId,
      ownerId: userId,
      monitorId: mappedMonitorId,
    }
  })

  const notifications = INITIAL_NOTIFICATIONS.map((template) => {
    const newId = isDemo ? template.id : `${template.id}${suffix}`
    const mappedMonitorId = template.relatedMonitorId
      ? monitorIdMap.get(template.relatedMonitorId) || null
      : null
    const mappedIncidentId = template.relatedIncidentId
      ? incidentIdMap.get(template.relatedIncidentId) || null
      : null

    return {
      ...deepClone(template),
      id: newId,
      ownerId: userId,
      relatedMonitorId: mappedMonitorId,
      relatedIncidentId: mappedIncidentId,
    }
  })

  return { monitors, incidents, notifications }
}

export function loadSeededUsersMap(localStorageRef) {
  const storage =
    localStorageRef ??
    (typeof window !== 'undefined' ? window.localStorage : null)
  if (!storage) return {}
  try {
    const raw = storage.getItem(SEEDED_USERS_STORAGE_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function saveSeededUsersMap(map, localStorageRef) {
  const storage =
    localStorageRef ??
    (typeof window !== 'undefined' ? window.localStorage : null)
  if (!storage) return
  try {
    storage.setItem(SEEDED_USERS_STORAGE_KEY, JSON.stringify(map))
  } catch {
    // Ignore storage quota or private browsing errors gracefully.
  }
}

export function ensureUserDemoData({
  store,
  userId,
  seedActions,
  localStorageRef,
}) {
  if (!store || !userId || !seedActions) {
    return { seededMonitors: false, seededIncidents: false, seededNotifications: false }
  }

  const seededMap = loadSeededUsersMap(localStorageRef)
  const existingEntry = seededMap[userId] || {}
  const state = store.getState()

  const hasExistingMonitors = state.monitors.items.some(
    (item) => item.ownerId === userId
  )
  const hasExistingIncidents = state.incidents.items.some(
    (item) => item.ownerId === userId
  )
  const hasExistingNotifications = state.notifications.items.some(
    (item) => item.ownerId === userId
  )

  const needMonitors = !existingEntry.monitors && !hasExistingMonitors
  const needIncidents = !existingEntry.incidents && !hasExistingIncidents
  const needNotifications = !existingEntry.notifications && !hasExistingNotifications

  const needMarkerUpdate =
    !existingEntry.monitors ||
    !existingEntry.incidents ||
    !existingEntry.notifications

  if (!needMonitors && !needIncidents && !needNotifications) {
    if (needMarkerUpdate) {
      seededMap[userId] = {
        monitors: true,
        incidents: true,
        notifications: true,
        seededAt: existingEntry.seededAt || new Date().toISOString(),
      }
      saveSeededUsersMap(seededMap, localStorageRef)
    }
    return {
      seededMonitors: false,
      seededIncidents: false,
      seededNotifications: false,
    }
  }

  const dataset = buildUserSeedDataset(userId)

  if (needMonitors) {
    store.dispatch(
      seedActions.seedMonitors({ ownerId: userId, items: dataset.monitors })
    )
  }

  if (needIncidents) {
    store.dispatch(
      seedActions.seedIncidents({ ownerId: userId, items: dataset.incidents })
    )
  }

  if (needNotifications) {
    store.dispatch(
      seedActions.seedNotifications({
        ownerId: userId,
        items: dataset.notifications,
      })
    )
  }

  seededMap[userId] = {
    monitors: true,
    incidents: true,
    notifications: true,
    seededAt: existingEntry.seededAt || new Date().toISOString(),
  }
  saveSeededUsersMap(seededMap, localStorageRef)

  return {
    seededMonitors: needMonitors,
    seededIncidents: needIncidents,
    seededNotifications: needNotifications,
  }
}
