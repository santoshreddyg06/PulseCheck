// Mock notifications dataset — frontend only.
// Assigned to DEMO_USER_ID so notifications respect the same ownerId isolation as monitors & incidents.
import { DEMO_USER_ID } from '../services/authService.js'

export const NOTIFICATION_TYPE_META = {
  monitor_down: {
    label: 'Monitor Down',
    tone: 'danger',
  },
  monitor_recovered: {
    label: 'Monitor Recovered',
    tone: 'success',
  },
  performance_degradation: {
    label: 'Performance Degradation',
    tone: 'warning',
  },
  incident_created: {
    label: 'Incident Created',
    tone: 'danger',
  },
  incident_resolved: {
    label: 'Incident Resolved',
    tone: 'success',
  },
  system_update: {
    label: 'System Update',
    tone: 'primary',
  },
}

const now = Date.now()
const minutesAgo = (m) => new Date(now - m * 60 * 1000).toISOString()
const hoursAgo = (h) => new Date(now - h * 60 * 60 * 1000).toISOString()
const daysAgo = (d) => new Date(now - d * 24 * 60 * 60 * 1000).toISOString()

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'ntf-101',
    ownerId: DEMO_USER_ID,
    type: 'incident_created',
    title: 'Critical incident opened: Webhook API',
    description: 'INC-105 triggered after repeated HTTP 503 responses were detected.',
    relatedMonitorId: 'mon-webhook',
    relatedIncidentId: 'INC-105',
    timestamp: minutesAgo(4),
    read: false,
  },
  {
    id: 'ntf-102',
    ownerId: DEMO_USER_ID,
    type: 'performance_degradation',
    title: 'Auth Service latency above threshold',
    description: 'Average response time reached 520 ms (threshold: 350 ms).',
    relatedMonitorId: 'mon-auth',
    relatedIncidentId: 'INC-104',
    timestamp: minutesAgo(18),
    read: false,
  },
  {
    id: 'ntf-103',
    ownerId: DEMO_USER_ID,
    type: 'monitor_down',
    title: 'Web Dashboard TLS handshake failure',
    description: 'HTTPS probes failed to connect during edge certificate rotation.',
    relatedMonitorId: 'mon-web',
    relatedIncidentId: 'INC-102',
    timestamp: hoursAgo(5),
    read: false,
  },
  {
    id: 'ntf-104',
    ownerId: DEMO_USER_ID,
    type: 'monitor_recovered',
    title: 'Web Dashboard recovered',
    description: 'Valid certificate chain restored and HTTP 200 OK checks resumed.',
    relatedMonitorId: 'mon-web',
    relatedIncidentId: 'INC-102',
    timestamp: hoursAgo(4),
    read: true,
  },
  {
    id: 'ntf-105',
    ownerId: DEMO_USER_ID,
    type: 'incident_resolved',
    title: 'Incident INC-103 resolved',
    description: 'Webhook timeout spike cleared after retry concurrency was rate-limited.',
    relatedMonitorId: 'mon-webhook',
    relatedIncidentId: 'INC-103',
    timestamp: daysAgo(1),
    read: true,
  },
  {
    id: 'ntf-106',
    ownerId: DEMO_USER_ID,
    type: 'system_update',
    title: 'PulseCheck UI update applied',
    description: 'Improved analytics consistency and tab-scoped authentication sessions are now active.',
    relatedMonitorId: null,
    relatedIncidentId: null,
    timestamp: daysAgo(2),
    read: true,
  },
]

export function formatRelativeTime(isoString, referenceMs = Date.now()) {
  if (!isoString) return '—'
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return isoString

  const diffSeconds = Math.max(0, Math.floor((referenceMs - date.getTime()) / 1000))
  if (diffSeconds < 60) return 'Just now'

  const diffMinutes = Math.floor(diffSeconds / 60)
  if (diffMinutes < 60) {
    return diffMinutes === 1 ? '1 minute ago' : `${diffMinutes} minutes ago`
  }

  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) {
    return diffHours === 1 ? '1 hour ago' : `${diffHours} hours ago`
  }

  const diffDays = Math.floor(diffHours / 24)
  if (diffDays === 1) return 'Yesterday'
  if (diffDays < 7) return `${diffDays} days ago`

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date)
}

export function resolveNotificationTarget(
  notification,
  monitors = [],
  incidents = []
) {
  if (!notification) return null

  if (notification.relatedIncidentId) {
    const incidentExists = incidents.some(
      (item) => item.id === notification.relatedIncidentId
    )
    if (incidentExists) {
      return {
        to: `/incidents/${notification.relatedIncidentId}`,
        label: `View ${notification.relatedIncidentId}`,
      }
    }
  }

  if (notification.relatedMonitorId) {
    const monitorExists = monitors.some(
      (item) => item.id === notification.relatedMonitorId
    )
    if (monitorExists) {
      return {
        to: '/monitors',
        label: 'View monitor',
      }
    }
  }

  return null
}
