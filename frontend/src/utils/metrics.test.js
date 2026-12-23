import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateMonitorStats,
  calculateIncidentStats,
  calculateUptimeMetrics,
  calculateLatencyMetrics,
  calculateTotalChecks,
  buildMonitorPerformanceRows,
} from './metrics.js'
import {
  DEFAULT_DATE_RANGE,
  ANALYTICS_DATE_RANGES,
  getRangeData,
  getSharedMetrics,
} from '../data/analyticsData.js'
import {
  MONITORS,
  INCIDENTS,
  getSystemHealth,
} from '../data/monitoringData.js'

describe('Shared Dashboard & Analytics metrics consistency', () => {
  it('returns identical shared metrics across all supported date ranges', () => {
    for (const range of ANALYTICS_DATE_RANGES) {
      const shared = getSharedMetrics(range.key, MONITORS, INCIDENTS)
      const rangeData = getRangeData(range.key)
      const uptime = calculateUptimeMetrics(
        rangeData.points,
        rangeData.previousPeriod.overallUptime
      )
      const latency = calculateLatencyMetrics(
        rangeData.points,
        rangeData.previousPeriod.avgLatency
      )
      const checks = calculateTotalChecks(
        rangeData.points,
        rangeData.previousPeriod.totalChecks
      )
      const health = getSystemHealth(MONITORS, INCIDENTS)

      assert.equal(shared.uptimeMetrics.formattedAverage, uptime.formattedAverage)
      assert.equal(shared.latencyMetrics.formattedAvg, latency.formattedAvg)
      assert.equal(shared.checkMetrics.total, checks.total)
      assert.equal(shared.monitorStats.total, health.totalMonitors)
      assert.equal(shared.monitorStats.operational, health.operationalCount)
      assert.equal(shared.monitorStats.down, health.downCount)
      assert.equal(shared.incidentStats.active, health.openIncidentsCount)
    }
  })

  it('defaults unknown date ranges to DEFAULT_DATE_RANGE (7d)', () => {
    const fallback = getSharedMetrics('unknown', MONITORS, INCIDENTS)
    const expected = getSharedMetrics(DEFAULT_DATE_RANGE, MONITORS, INCIDENTS)

    assert.equal(fallback.rangeData.key, DEFAULT_DATE_RANGE)
    assert.equal(fallback.uptimeMetrics.formattedAverage, expected.uptimeMetrics.formattedAverage)
    assert.equal(fallback.latencyMetrics.formattedAvg, expected.latencyMetrics.formattedAvg)
    assert.equal(fallback.checkMetrics.total, expected.checkMetrics.total)
  })

  it('computes expected baseline values for the default mock dataset', () => {
    const shared7d = getSharedMetrics('7d', MONITORS, INCIDENTS)

    assert.equal(shared7d.uptimeMetrics.formattedAverage, '99.66%')
    assert.equal(shared7d.latencyMetrics.formattedAvg, '163 ms')
    assert.equal(shared7d.checkMetrics.total, 8064)
    assert.equal(shared7d.monitorStats.total, 5)
    assert.equal(shared7d.monitorStats.active, 4)
    assert.equal(shared7d.monitorStats.operational, 3)
    assert.equal(shared7d.monitorStats.degraded, 1)
    assert.equal(shared7d.monitorStats.down, 0)
    assert.equal(shared7d.monitorStats.paused, 1)
    assert.equal(shared7d.incidentStats.total, 5)
    assert.equal(shared7d.incidentStats.active, 2)
    assert.equal(shared7d.incidentStats.resolved, 3)
  })

  it('handles paused and down monitors consistently', () => {
    const monitors = [
      { id: 'm1', name: 'API', url: 'https://a.test', status: 'operational', uptime: '100.00%', latency: '90 ms' },
      { id: 'm2', name: 'Checkout', url: 'https://c.test', status: 'down', uptime: '95.00%', latency: 'Timeout' },
      { id: 'm3', name: 'Worker', url: 'https://w.test', status: 'paused', uptime: '—', latency: '—' },
      { id: 'm4', name: 'New', url: 'https://n.test', status: 'pending', uptime: '—', latency: '—' },
    ]
    const stats = calculateMonitorStats(monitors)
    const health = getSystemHealth(monitors, [])
    const rows = buildMonitorPerformanceRows(monitors, [])

    assert.equal(stats.total, 4)
    assert.equal(stats.active, 3)
    assert.equal(stats.operational, 1)
    assert.equal(stats.down, 1)
    assert.equal(stats.affected, 1)
    assert.equal(stats.paused, 1)
    assert.equal(stats.pending, 1)
    assert.equal(health.status, 'down')
    assert.equal(health.downCount, 1)

    const pausedRow = rows.find((r) => r.id === 'm3')
    assert.equal(pausedRow.uptime, '—')
    assert.equal(pausedRow.avgResponseTime, '—')
    assert.equal(pausedRow.isPaused, true)

    const pendingRow = rows.find((r) => r.id === 'm4')
    assert.equal(pendingRow.uptime, '—')
    assert.equal(pendingRow.avgResponseTime, '—')
    assert.equal(pendingRow.isPending, true)
  })

  it('preserves deleted monitor references in performance rows', () => {
    const remainingMonitors = MONITORS.filter((m) => m.id !== 'mon-api')
    const rows = buildMonitorPerformanceRows(remainingMonitors, INCIDENTS)
    const deleted = rows.find((r) => r.id === 'mon-api')

    assert.ok(deleted)
    assert.equal(deleted.isDeleted, true)
    assert.equal(deleted.status, 'deleted')
    assert.equal(deleted.name, 'Core API Gateway')
    assert.equal(deleted.uptime, '—')
    assert.equal(deleted.avgResponseTime, '—')
    assert.equal(deleted.incidentCount, 1)
    assert.equal(deleted.openIncidentCount, 0)
  })

  it('handles empty datasets safely without NaN or crashes', () => {
    const monitorStats = calculateMonitorStats([])
    const incidentStats = calculateIncidentStats([])
    const uptime = calculateUptimeMetrics([], null)
    const latency = calculateLatencyMetrics([], null)
    const checks = calculateTotalChecks([], null)
    const rows = buildMonitorPerformanceRows([], [])
    const health = getSystemHealth([], [])

    assert.deepEqual(monitorStats, {
      total: 0,
      active: 0,
      operational: 0,
      degraded: 0,
      down: 0,
      affected: 0,
      pending: 0,
      paused: 0,
    })
    assert.equal(incidentStats.total, 0)
    assert.equal(incidentStats.active, 0)
    assert.equal(uptime.formattedAverage, '—')
    assert.equal(uptime.delta, null)
    assert.equal(latency.formattedAvg, '—')
    assert.equal(latency.delta, null)
    assert.equal(checks.total, 0)
    assert.equal(checks.deltaPct, null)
    assert.equal(rows.length, 0)
    assert.equal(health.status, 'operational')
    assert.equal(health.label, 'All systems operational')
  })
})
