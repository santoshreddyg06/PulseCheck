// Shared preview monitoring data — replace with API calls once backend endpoints are wired up.

export const RESPONSE_DATA = {
  '24h': [
    { time: '00:00', latency: 142 },
    { time: '03:00', latency: 138 },
    { time: '06:00', latency: 151 },
    { time: '09:00', latency: 184 },
    { time: '12:00', latency: 169 },
    { time: '15:00', latency: 158 },
    { time: '18:00', latency: 173 },
    { time: '21:00', latency: 149 },
    { time: 'Now', latency: 145 },
  ],
  '7d': [
    { time: 'Mon', latency: 154 },
    { time: 'Tue', latency: 161 },
    { time: 'Wed', latency: 148 },
    { time: 'Thu', latency: 179 },
    { time: 'Fri', latency: 163 },
    { time: 'Sat', latency: 139 },
    { time: 'Sun', latency: 145 },
  ],
  '30d': [
    { time: 'Wk 1', latency: 166 },
    { time: 'Wk 2', latency: 159 },
    { time: 'Wk 3', latency: 151 },
    { time: 'Wk 4', latency: 145 },
  ],
}

export const MONITORS = [
  {
    id: 'mon-auth',
    name: 'Auth Service',
    url: 'https://auth.pulsecheck.app/v1/ping',
    method: 'GET',
    status: 'degraded',
    previousStatus: 'degraded',
    uptime: '99.42%',
    latencyMs: 520,
    latency: '520 ms',
    interval: 5,
    issue: 'Elevated latency · INC-104',
    lastChecked: '20s ago',
    ticks: Array.from({ length: 24 }, (_, i) => (i >= 17 && i <= 19 ? 'warn' : 'up')),
  },
  {
    id: 'mon-api',
    name: 'Core API Gateway',
    url: 'https://api.pulsecheck.app/health',
    method: 'GET',
    status: 'operational',
    previousStatus: 'operational',
    uptime: '99.98%',
    latencyMs: 145,
    latency: '145 ms',
    interval: 5,
    lastChecked: '18s ago',
    ticks: Array.from({ length: 24 }, () => 'up'),
  },
  {
    id: 'mon-web',
    name: 'Web Dashboard',
    url: 'https://pulsecheck.app',
    method: 'HEAD',
    status: 'operational',
    previousStatus: 'operational',
    uptime: '100.00%',
    latencyMs: 96,
    latency: '96 ms',
    interval: 5,
    lastChecked: '12s ago',
    ticks: Array.from({ length: 24 }, () => 'up'),
  },
  {
    id: 'mon-webhook',
    name: 'Webhook API',
    url: 'https://hooks.pulsecheck.app/status',
    method: 'GET',
    status: 'operational',
    previousStatus: 'operational',
    uptime: '99.95%',
    latencyMs: 110,
    latency: '110 ms',
    interval: 1,
    lastChecked: '24s ago',
    ticks: Array.from({ length: 24 }, (_, i) => (i === 5 ? 'warn' : 'up')),
  },
  {
    id: 'mon-payment',
    name: 'Payment API',
    url: 'https://payment.pulsecheck.app/health',
    method: 'GET',
    status: 'paused',
    previousStatus: 'operational',
    uptime: '—',
    latencyMs: null,
    latency: '—',
    interval: 5,
    lastChecked: 'Paused',
    ticks: Array.from({ length: 24 }, () => 'paused'),
  },
]

export const RECENT_INCIDENTS = [
  {
    id: 'INC-104',
    title: 'Elevated latency on Auth Service',
    time: '18 min ago',
    status: 'investigating',
    service: 'Auth Service',
  },
  {
    id: 'INC-103',
    title: 'Webhook timeout spike',
    time: 'Yesterday · resolved in 12m',
    status: 'resolved',
    service: 'Webhook API',
  },
  {
    id: 'INC-102',
    title: 'Scheduled TLS renewal check',
    time: '3 days ago · resolved in 4m',
    status: 'resolved',
    service: 'Core API Gateway',
  },
]

export const CHECK_INTERVAL_OPTIONS = [
  { value: 1, label: '1 min' },
  { value: 5, label: '5 min' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 60, label: '60 min' },
]

export const HTTP_METHOD_OPTIONS = ['GET', 'HEAD', 'POST']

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

export function getSystemHealth(monitors = MONITORS, incidents = RECENT_INCIDENTS) {
  const downCount = monitors.filter((m) => m.status === 'down').length
  const degradedCount = monitors.filter((m) => m.status === 'degraded').length
  const operationalCount = monitors.filter((m) => m.status === 'operational').length
  const pausedCount = monitors.filter((m) => m.status === 'paused').length
  const activeCount = monitors.length - pausedCount
  const openIncidentsCount = incidents.filter((i) => i.status !== 'resolved').length
  const affectedCount = downCount + degradedCount

  if (downCount > 0) {
    return {
      status: 'down',
      label: downCount === 1 ? '1 service down' : `${downCount} services down`,
      shortLabel: `${downCount} down`,
      downCount,
      degradedCount,
      operationalCount,
      pausedCount,
      activeCount,
      openIncidentsCount,
      totalMonitors: monitors.length,
    }
  }

  if (affectedCount > 0 || openIncidentsCount > 0) {
    const count = affectedCount || openIncidentsCount
    return {
      status: 'degraded',
      label:
        count === 1
          ? '1 service needs attention'
          : `${count} services need attention`,
      shortLabel: `${count} degraded`,
      downCount,
      degradedCount,
      operationalCount,
      pausedCount,
      activeCount,
      openIncidentsCount,
      totalMonitors: monitors.length,
    }
  }

  return {
    status: 'operational',
    label: 'All systems operational',
    shortLabel: 'Operational',
    downCount,
    degradedCount,
    operationalCount,
    pausedCount,
    activeCount,
    openIncidentsCount,
    totalMonitors: monitors.length,
  }
}
