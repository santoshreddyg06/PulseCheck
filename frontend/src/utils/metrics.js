// Shared pure metric calculation helpers for Dashboard, Analytics, Monitors, Incidents, and TopBar.
// Zero side effects and no React/Redux dependencies so they can be unit tested directly.

export function calculateMonitorStats(monitors = []) {
  const safeMonitors = Array.isArray(monitors) ? monitors : []
  const total = safeMonitors.length
  const operational = safeMonitors.filter((m) => m.status === 'operational').length
  const degraded = safeMonitors.filter((m) => m.status === 'degraded').length
  const down = safeMonitors.filter((m) => m.status === 'down').length
  const pending = safeMonitors.filter((m) => m.status === 'pending').length
  const paused = safeMonitors.filter((m) => m.status === 'paused').length
  const active = total - paused
  const affected = degraded + down

  return {
    total,
    active,
    operational,
    degraded,
    down,
    affected,
    pending,
    paused,
  }
}

export function calculateIncidentStats(incidents = []) {
  const safeIncidents = Array.isArray(incidents) ? incidents : []
  const total = safeIncidents.length
  const open = safeIncidents.filter((i) => i.status === 'open').length
  const investigating = safeIncidents.filter((i) => i.status === 'investigating').length
  const resolved = safeIncidents.filter((i) => i.status === 'resolved').length
  const active = open + investigating

  const critical = safeIncidents.filter((i) => i.severity === 'critical').length
  const major = safeIncidents.filter((i) => i.severity === 'major').length
  const minor = safeIncidents.filter((i) => i.severity === 'minor').length
  const criticalOpen = safeIncidents.filter(
    (i) => i.status !== 'resolved' && i.severity === 'critical'
  ).length

  const bySeverity = [
    { name: 'Critical', key: 'critical', value: critical, color: 'var(--danger)' },
    { name: 'Major', key: 'major', value: major, color: 'var(--warning)' },
    { name: 'Minor', key: 'minor', value: minor, color: 'var(--primary)' },
  ]

  return {
    total,
    open,
    investigating,
    active,
    resolved,
    critical,
    major,
    minor,
    criticalOpen,
    bySeverity,
  }
}

export function calculateUptimeMetrics(points = [], previousUptime = null) {
  const safePoints = Array.isArray(points) ? points : []
  if (safePoints.length === 0) {
    return {
      average: 0,
      delta: null,
      formattedAverage: '—',
      formattedDelta: 'No baseline',
      isImproved: null,
    }
  }

  const average =
    safePoints.reduce((sum, point) => sum + point.uptime, 0) / safePoints.length
  const delta =
    previousUptime != null ? Number((average - previousUptime).toFixed(2)) : null

  return {
    average: Number(average.toFixed(2)),
    delta,
    formattedAverage: `${average.toFixed(2)}%`,
    formattedDelta:
      delta == null
        ? 'No baseline'
        : `${delta >= 0 ? '+' : ''}${delta.toFixed(2)}%`,
    isImproved: delta == null ? null : delta >= 0,
  }
}

export function calculateLatencyMetrics(points = [], previousAvgLatency = null) {
  const safePoints = Array.isArray(points) ? points : []
  if (safePoints.length === 0) {
    return {
      avg: 0,
      min: 0,
      max: 0,
      delta: null,
      formattedAvg: '—',
      formattedDelta: 'No baseline',
      isImproved: null,
    }
  }

  const avg = Math.round(
    safePoints.reduce((sum, point) => sum + point.avgLatency, 0) / safePoints.length
  )
  const min = Math.min(...safePoints.map((point) => point.minLatency))
  const max = Math.max(...safePoints.map((point) => point.maxLatency))
  const delta =
    previousAvgLatency != null ? avg - previousAvgLatency : null

  return {
    avg,
    min,
    max,
    delta,
    formattedAvg: `${avg} ms`,
    formattedDelta:
      delta == null
        ? 'No baseline'
        : `${delta > 0 ? '+' : ''}${delta} ms`,
    // Lower latency is better.
    isImproved: delta == null ? null : delta <= 0,
  }
}

export function calculateTotalChecks(points = [], previousTotal = null) {
  const safePoints = Array.isArray(points) ? points : []
  const total = safePoints.reduce((sum, point) => sum + (point.checks || 0), 0)
  const deltaPct =
    previousTotal != null && previousTotal > 0
      ? Number((((total - previousTotal) / previousTotal) * 100).toFixed(1))
      : null

  return {
    total,
    deltaPct,
    formattedTotal: total.toLocaleString('en-US'),
    formattedDelta:
      deltaPct == null
        ? 'No baseline'
        : `${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(1)}%`,
    isPositive: deltaPct == null ? null : deltaPct >= 0,
  }
}

export function buildMonitorPerformanceRows(monitors = [], incidents = []) {
  const safeMonitors = Array.isArray(monitors) ? monitors : []
  const safeIncidents = Array.isArray(incidents) ? incidents : []
  const incidentCounts = new Map()
  const deletedSnapshots = new Map()
  const liveIds = new Set(safeMonitors.map((m) => m.id))

  for (const incident of safeIncidents) {
    const key = incident.monitorId || `unknown-${incident.id}`
    const current = incidentCounts.get(key) || { total: 0, open: 0 }
    current.total += 1
    if (incident.status !== 'resolved') {
      current.open += 1
    }
    incidentCounts.set(key, current)

    if (!liveIds.has(key) && !deletedSnapshots.has(key)) {
      deletedSnapshots.set(key, {
        id: key,
        name: incident.monitorName || 'Removed monitor',
        url: incident.monitorUrl || '',
      })
    }
  }

  const liveRows = safeMonitors.map((monitor) => {
    const counts = incidentCounts.get(monitor.id) || { total: 0, open: 0 }
    const isPaused = monitor.status === 'paused'
    const isPending = monitor.status === 'pending'

    return {
      id: monitor.id,
      name: monitor.name,
      url: monitor.url,
      status: monitor.status,
      uptime: isPaused || isPending ? '—' : monitor.uptime,
      avgResponseTime: isPaused || isPending ? '—' : monitor.latency,
      incidentCount: counts.total,
      openIncidentCount: counts.open,
      isDeleted: false,
      isPaused,
      isPending,
    }
  })

  const deletedRows = Array.from(deletedSnapshots.values()).map((snapshot) => {
    const counts = incidentCounts.get(snapshot.id) || { total: 0, open: 0 }
    return {
      id: snapshot.id,
      name: snapshot.name,
      url: snapshot.url,
      status: 'deleted',
      uptime: '—',
      avgResponseTime: '—',
      incidentCount: counts.total,
      openIncidentCount: counts.open,
      isDeleted: true,
      isPaused: false,
      isPending: false,
    }
  })

  const rank = { down: 0, degraded: 1, operational: 2, pending: 3, paused: 4, deleted: 5 }
  return [...liveRows, ...deletedRows].sort(
    (a, b) => (rank[a.status] ?? 6) - (rank[b.status] ?? 6)
  )
}
