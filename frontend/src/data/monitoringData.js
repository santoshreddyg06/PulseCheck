// Shared preview monitoring data — replace with API calls once backend endpoints are wired up.
import { calculateMonitorStats, calculateIncidentStats } from '../utils/metrics.js'
import { DEMO_USER_ID } from '../services/authService.js'

export const MONITORS = [
  {
    id: 'mon-auth',
    ownerId: DEMO_USER_ID,
    name: 'Auth Service',
    url: 'https://auth.pulsecheck.app/v1/ping',
    type: 'API',
    method: 'GET',
    status: 'degraded',
    previousStatus: 'degraded',
    uptime: '99.42%',
    latencyMs: 520,
    latency: '520 ms',
    interval: 5,
    timeout: 10,
    expectedStatus: 200,
    threshold: 350,
    issue: 'Elevated latency · INC-104',
    lastChecked: '20s ago',
    ticks: Array.from({ length: 24 }, (_, i) => (i >= 17 && i <= 19 ? 'warn' : 'up')),
  },
  {
    id: 'mon-api',
    ownerId: DEMO_USER_ID,
    name: 'Core API Gateway',
    url: 'https://api.pulsecheck.app/health',
    type: 'API',
    method: 'GET',
    status: 'operational',
    previousStatus: 'operational',
    uptime: '99.98%',
    latencyMs: 145,
    latency: '145 ms',
    interval: 5,
    timeout: 10,
    expectedStatus: 200,
    threshold: 500,
    lastChecked: '18s ago',
    ticks: Array.from({ length: 24 }, () => 'up'),
  },
  {
    id: 'mon-web',
    ownerId: DEMO_USER_ID,
    name: 'Web Dashboard',
    url: 'https://pulsecheck.app',
    type: 'Website',
    method: 'GET',
    status: 'operational',
    previousStatus: 'operational',
    uptime: '100.00%',
    latencyMs: 96,
    latency: '96 ms',
    interval: 5,
    timeout: 10,
    expectedStatus: 200,
    threshold: 800,
    lastChecked: '12s ago',
    ticks: Array.from({ length: 24 }, () => 'up'),
  },
  {
    id: 'mon-webhook',
    ownerId: DEMO_USER_ID,
    name: 'Webhook API',
    url: 'https://hooks.pulsecheck.app/status',
    type: 'API',
    method: 'POST',
    status: 'operational',
    previousStatus: 'operational',
    uptime: '99.95%',
    latencyMs: 110,
    latency: '110 ms',
    interval: 1,
    timeout: 10,
    expectedStatus: 200,
    threshold: 400,
    lastChecked: '24s ago',
    ticks: Array.from({ length: 24 }, (_, i) => (i === 5 ? 'warn' : 'up')),
  },
  {
    id: 'mon-payment',
    ownerId: DEMO_USER_ID,
    name: 'Payment API',
    url: 'https://payment.pulsecheck.app/health',
    type: 'API',
    method: 'GET',
    status: 'paused',
    previousStatus: 'operational',
    uptime: '—',
    latencyMs: null,
    latency: '—',
    interval: 10,
    timeout: 15,
    expectedStatus: 200,
    threshold: 500,
    lastChecked: 'Paused',
    ticks: Array.from({ length: 24 }, () => 'paused'),
  },
]

export const INCIDENTS = [
  {
    id: 'INC-104',
    ownerId: DEMO_USER_ID,
    title: 'API response time exceeded configured threshold',
    description:
      'Auth Service latency climbed above the 350 ms threshold across multiple consecutive checks, causing slower token verification responses.',
    monitorId: 'mon-auth',
    monitorName: 'Auth Service',
    monitorUrl: 'https://auth.pulsecheck.app/v1/ping',
    status: 'investigating',
    severity: 'major',
    startedAt: '2026-12-23T07:42:00.000Z',
    resolvedAt: null,
    duration: '18 min (ongoing)',
    responseTime: '520 ms',
    httpStatus: '200 OK (slow response)',
    rootCause:
      'Mock analysis: Session store connection pool saturation appears to be queueing token lookup requests during peak login traffic.',
    resolution: '',
    timeline: [
      {
        id: 'evt-104-1',
        type: 'detected',
        label: 'Incident detected',
        detail: 'Response time reached 492 ms (threshold: 350 ms).',
        timestamp: '2026-12-23T07:42:00.000Z',
      },
      {
        id: 'evt-104-2',
        type: 'confirmed',
        label: 'Monitoring failure confirmed',
        detail: '3 consecutive checks exceeded latency threshold (peak: 520 ms).',
        timestamp: '2026-12-23T07:47:00.000Z',
      },
      {
        id: 'evt-104-3',
        type: 'investigating',
        label: 'Marked as investigating',
        detail: 'On-call engineer began reviewing Auth Service pool metrics.',
        timestamp: '2026-12-23T07:51:00.000Z',
      },
    ],
  },
  {
    id: 'INC-105',
    ownerId: DEMO_USER_ID,
    title: 'Repeated HTTP 503 responses on Webhook API',
    description:
      'Inbound webhook status probes returned intermittent HTTP 503 errors from upstream worker saturation.',
    monitorId: 'mon-webhook',
    monitorName: 'Webhook API',
    monitorUrl: 'https://hooks.pulsecheck.app/status',
    status: 'open',
    severity: 'critical',
    startedAt: '2026-12-23T07:54:00.000Z',
    resolvedAt: null,
    duration: '6 min (ongoing)',
    responseTime: '1,840 ms',
    httpStatus: '503 Service Unavailable',
    rootCause:
      'Mock analysis: Downstream delivery queue backpressure likely triggered temporary circuit breaker rejections.',
    resolution: '',
    timeline: [
      {
        id: 'evt-105-1',
        type: 'detected',
        label: 'Incident detected',
        detail: 'Endpoint returned HTTP 503 Service Unavailable.',
        timestamp: '2026-12-23T07:54:00.000Z',
      },
      {
        id: 'evt-105-2',
        type: 'confirmed',
        label: 'Monitoring failure confirmed',
        detail: 'Repeated HTTP 5xx responses observed across consecutive checks.',
        timestamp: '2026-12-23T07:56:00.000Z',
      },
    ],
  },
  {
    id: 'INC-103',
    ownerId: DEMO_USER_ID,
    title: 'Webhook timeout spike during burst traffic',
    description:
      'Webhook API probes timed out after 10 seconds while a batch retry job flushed queued events.',
    monitorId: 'mon-webhook',
    monitorName: 'Webhook API',
    monitorUrl: 'https://hooks.pulsecheck.app/status',
    status: 'resolved',
    severity: 'major',
    startedAt: '2026-12-22T14:10:00.000Z',
    resolvedAt: '2026-12-22T14:22:00.000Z',
    duration: '12 min',
    responseTime: 'Timeout (>10s)',
    httpStatus: 'Request timeout',
    rootCause:
      'Mock analysis: Concurrent retry workers exhausted available HTTP connections for 12 minutes.',
    resolution:
      'Rate-limited retry concurrency and confirmed normal 110 ms response times across subsequent checks.',
    timeline: [
      {
        id: 'evt-103-1',
        type: 'detected',
        label: 'Incident detected',
        detail: 'Probe timed out after 10,000 ms.',
        timestamp: '2026-12-22T14:10:00.000Z',
      },
      {
        id: 'evt-103-2',
        type: 'investigating',
        label: 'Marked as investigating',
        detail: 'Identified elevated retry queue depth on worker nodes.',
        timestamp: '2026-12-22T14:14:00.000Z',
      },
      {
        id: 'evt-103-3',
        type: 'recovered',
        label: 'Service recovered',
        detail: 'Response times stabilized back below 150 ms.',
        timestamp: '2026-12-22T14:20:00.000Z',
      },
      {
        id: 'evt-103-4',
        type: 'resolved',
        label: 'Incident resolved',
        detail: 'Marked resolved after 2 consecutive healthy checks.',
        timestamp: '2026-12-22T14:22:00.000Z',
      },
    ],
  },
  {
    id: 'INC-102',
    ownerId: DEMO_USER_ID,
    title: 'Web Dashboard briefly unreachable',
    description:
      'Edge DNS propagation briefly caused failed HTTPS handshakes when connecting to the dashboard root domain.',
    monitorId: 'mon-web',
    monitorName: 'Web Dashboard',
    monitorUrl: 'https://pulsecheck.app',
    status: 'resolved',
    severity: 'critical',
    startedAt: '2026-12-20T09:15:00.000Z',
    resolvedAt: '2026-12-20T09:24:00.000Z',
    duration: '9 min',
    responseTime: 'Timeout (>10s)',
    httpStatus: 'TLS handshake failed',
    rootCause:
      'Mock analysis: Automated certificate rotation briefly served a stale chain on one edge region.',
    resolution:
      'Purged edge TLS cache and verified valid HTTPS responses globally.',
    timeline: [
      {
        id: 'evt-102-1',
        type: 'detected',
        label: 'Incident detected',
        detail: 'HTTPS check failed with TLS handshake error.',
        timestamp: '2026-12-20T09:15:00.000Z',
      },
      {
        id: 'evt-102-2',
        type: 'confirmed',
        label: 'Monitoring failure confirmed',
        detail: 'Website remained unreachable from primary region.',
        timestamp: '2026-12-20T09:17:00.000Z',
      },
      {
        id: 'evt-102-3',
        type: 'recovered',
        label: 'Service recovered',
        detail: 'Valid certificate chain served and 200 OK restored.',
        timestamp: '2026-12-20T09:22:00.000Z',
      },
      {
        id: 'evt-102-4',
        type: 'resolved',
        label: 'Incident resolved',
        detail: 'Incident closed after edge verification completed.',
        timestamp: '2026-12-20T09:24:00.000Z',
      },
    ],
  },
  {
    id: 'INC-101',
    ownerId: DEMO_USER_ID,
    title: 'Core API Gateway brief latency blip',
    description:
      'Minor response-time spike detected during scheduled cache warm-up following deployment.',
    monitorId: 'mon-api',
    monitorName: 'Core API Gateway',
    monitorUrl: 'https://api.pulsecheck.app/health',
    status: 'resolved',
    severity: 'minor',
    startedAt: '2026-12-19T11:30:00.000Z',
    resolvedAt: '2026-12-19T11:34:00.000Z',
    duration: '4 min',
    responseTime: '612 ms',
    httpStatus: '200 OK (slow response)',
    rootCause:
      'Mock analysis: Cold cache after rolling restart temporarily increased upstream database reads.',
    resolution:
      'Cache warmed automatically and gateway latency returned to 145 ms.',
    timeline: [
      {
        id: 'evt-101-1',
        type: 'detected',
        label: 'Incident detected',
        detail: 'Latency reached 612 ms (threshold: 500 ms).',
        timestamp: '2026-12-19T11:30:00.000Z',
      },
      {
        id: 'evt-101-2',
        type: 'recovered',
        label: 'Service recovered',
        detail: 'Response time dropped back to 148 ms.',
        timestamp: '2026-12-19T11:33:00.000Z',
      },
      {
        id: 'evt-101-3',
        type: 'resolved',
        label: 'Incident resolved',
        detail: 'Closed after confirming sustained healthy performance.',
        timestamp: '2026-12-19T11:34:00.000Z',
      },
    ],
  },
]

export const MONITOR_TYPE_OPTIONS = ['Website', 'API']

export const CHECK_INTERVAL_OPTIONS = [
  { value: 1, label: '1 min' },
  { value: 5, label: '5 min' },
  { value: 10, label: '10 min' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
]

export const HTTP_METHOD_OPTIONS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

export function formatInterval(minutes) {
  if (!minutes) return '—'
  if (minutes >= 60 && minutes % 60 === 0) {
    return `${minutes / 60} hr`
  }
  return `${minutes} min`
}

export function getDisplayHost(url) {
  try {
    const parsed = new URL(url)
    return `${parsed.host}${parsed.pathname === '/' ? '' : parsed.pathname}`
  } catch {
    return url
  }
}

export function formatTimestamp(isoString) {
  if (!isoString) return '—'
  try {
    const date = new Date(isoString)
    if (Number.isNaN(date.getTime())) return isoString
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  } catch {
    return isoString
  }
}

export function resolveIncidentMonitor(incident, monitors = []) {
  const liveMonitor = monitors.find((m) => m.id === incident.monitorId)
  if (liveMonitor) {
    return {
      name: liveMonitor.name,
      url: liveMonitor.url,
      status: liveMonitor.status,
      isDeleted: false,
    }
  }
  return {
    name: incident.monitorName || 'Unknown monitor',
    url: incident.monitorUrl || '',
    status: null,
    isDeleted: true,
  }
}

export function getSystemHealth(monitors = MONITORS, incidents = INCIDENTS) {
  const m = calculateMonitorStats(monitors)
  const inc = calculateIncidentStats(incidents)
  const base = {
    downCount: m.down,
    degradedCount: m.degraded,
    operationalCount: m.operational,
    pendingCount: m.pending,
    pausedCount: m.paused,
    activeCount: m.active,
    affectedCount: m.affected,
    openIncidentsCount: inc.active,
    criticalOpenCount: inc.criticalOpen,
    totalMonitors: m.total,
  }

  if (m.down > 0) {
    return {
      status: 'down',
      label: m.down === 1 ? '1 service down' : `${m.down} services down`,
      shortLabel: `${m.down} down`,
      ...base,
    }
  }

  if (m.affected > 0 || inc.active > 0) {
    return {
      status: inc.criticalOpen > 0 ? 'down' : 'degraded',
      label:
        inc.active > 0
          ? inc.active === 1
            ? '1 open incident'
            : `${inc.active} open incidents`
          : m.affected === 1
            ? '1 service needs attention'
            : `${m.affected} services need attention`,
      shortLabel:
        inc.active > 0 ? `${inc.active} open` : `${m.affected} degraded`,
      ...base,
    }
  }

  return {
    status: 'operational',
    label: 'All systems operational',
    shortLabel: 'Operational',
    ...base,
  }
}
