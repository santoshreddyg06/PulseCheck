// Single source of truth for mock historical check metrics across Dashboard and Analytics.
// Monitors and incidents themselves are ALWAYS read from Redux state (never duplicated here).
import {
  calculateMonitorStats,
  calculateIncidentStats,
  calculateUptimeMetrics,
  calculateLatencyMetrics,
  calculateTotalChecks,
  buildMonitorPerformanceRows,
} from '../utils/metrics.js'

export const DEFAULT_DATE_RANGE = '7d'

export const ANALYTICS_DATE_RANGES = [
  { key: '24h', label: 'Last 24 Hours', shortLabel: '24h', comparisonLabel: 'vs prior 24h' },
  { key: '7d', label: 'Last 7 Days', shortLabel: '7d', comparisonLabel: 'vs prior 7d' },
  { key: '30d', label: 'Last 30 Days', shortLabel: '30d', comparisonLabel: 'vs prior 30d' },
]

export const HISTORICAL_CHECKS = {
  '24h': {
    previousPeriod: {
      overallUptime: 99.64,
      avgLatency: 168,
      totalChecks: 1120,
    },
    points: [
      { label: '00:00', uptime: 99.95, avgLatency: 142, minLatency: 94, maxLatency: 238, checks: 144 },
      { label: '03:00', uptime: 100.0, avgLatency: 136, minLatency: 91, maxLatency: 204, checks: 144 },
      { label: '06:00', uptime: 99.9, avgLatency: 149, minLatency: 98, maxLatency: 265, checks: 144 },
      { label: '09:00', uptime: 99.4, avgLatency: 194, minLatency: 112, maxLatency: 468, checks: 144 },
      { label: '12:00', uptime: 99.6, avgLatency: 171, minLatency: 104, maxLatency: 392, checks: 144 },
      { label: '15:00', uptime: 99.72, avgLatency: 162, minLatency: 99, maxLatency: 315, checks: 144 },
      { label: '18:00', uptime: 99.3, avgLatency: 186, minLatency: 108, maxLatency: 520, checks: 144 },
      { label: '21:00', uptime: 99.85, avgLatency: 151, minLatency: 96, maxLatency: 248, checks: 144 },
    ],
  },
  '7d': {
    previousPeriod: {
      overallUptime: 99.58,
      avgLatency: 164,
      totalChecks: 7850,
    },
    points: [
      { label: 'Dec 17', uptime: 99.92, avgLatency: 148, minLatency: 92, maxLatency: 280, checks: 1152 },
      { label: 'Dec 18', uptime: 99.84, avgLatency: 155, minLatency: 95, maxLatency: 325, checks: 1152 },
      { label: 'Dec 19', uptime: 99.61, avgLatency: 169, minLatency: 101, maxLatency: 612, checks: 1152 },
      { label: 'Dec 20', uptime: 99.28, avgLatency: 182, minLatency: 106, maxLatency: 740, checks: 1152 },
      { label: 'Dec 21', uptime: 99.89, avgLatency: 151, minLatency: 93, maxLatency: 294, checks: 1152 },
      { label: 'Dec 22', uptime: 99.46, avgLatency: 174, minLatency: 98, maxLatency: 685, checks: 1152 },
      { label: 'Dec 23', uptime: 99.59, avgLatency: 161, minLatency: 96, maxLatency: 520, checks: 1152 },
    ],
  },
  '30d': {
    previousPeriod: {
      overallUptime: 99.42,
      avgLatency: 172,
      totalChecks: 33200,
    },
    points: [
      { label: 'Nov 24', uptime: 99.78, avgLatency: 162, minLatency: 94, maxLatency: 410, checks: 4608 },
      { label: 'Nov 28', uptime: 99.54, avgLatency: 171, minLatency: 99, maxLatency: 580, checks: 4608 },
      { label: 'Dec 02', uptime: 99.88, avgLatency: 154, minLatency: 91, maxLatency: 340, checks: 4608 },
      { label: 'Dec 06', uptime: 99.31, avgLatency: 185, minLatency: 104, maxLatency: 760, checks: 4608 },
      { label: 'Dec 10', uptime: 99.69, avgLatency: 163, minLatency: 95, maxLatency: 495, checks: 4608 },
      { label: 'Dec 14', uptime: 99.82, avgLatency: 158, minLatency: 92, maxLatency: 380, checks: 4608 },
      { label: 'Dec 18', uptime: 99.48, avgLatency: 174, minLatency: 100, maxLatency: 645, checks: 4608 },
      { label: 'Dec 23', uptime: 99.62, avgLatency: 160, minLatency: 96, maxLatency: 520, checks: 2304 },
    ],
  },
}

export function getRangeData(rangeKey = DEFAULT_DATE_RANGE) {
  const meta =
    ANALYTICS_DATE_RANGES.find((r) => r.key === rangeKey) ||
    ANALYTICS_DATE_RANGES.find((r) => r.key === DEFAULT_DATE_RANGE)
  const dataset = HISTORICAL_CHECKS[meta.key]

  return {
    ...meta,
    points: dataset.points,
    previousPeriod: dataset.previousPeriod,
  }
}

export function getSharedMetrics(rangeKey = DEFAULT_DATE_RANGE, monitors = [], incidents = []) {
  const baseRange = getRangeData(rangeKey)
  const monitorStats = calculateMonitorStats(monitors)
  const incidentStats = calculateIncidentStats(incidents)

  // Isolate historical check series when the signed-in user has no monitors yet.
  const hasMonitors = monitorStats.total > 0
  const rangeData = hasMonitors
    ? baseRange
    : {
        ...baseRange,
        points: [],
        previousPeriod: {
          overallUptime: null,
          avgLatency: null,
          totalChecks: null,
        },
      }

  const uptimeMetrics = calculateUptimeMetrics(
    rangeData.points,
    rangeData.previousPeriod.overallUptime
  )
  const latencyMetrics = calculateLatencyMetrics(
    rangeData.points,
    rangeData.previousPeriod.avgLatency
  )
  const checkMetrics = calculateTotalChecks(
    rangeData.points,
    rangeData.previousPeriod.totalChecks
  )

  return {
    rangeData,
    uptimeMetrics,
    latencyMetrics,
    checkMetrics,
    monitorStats,
    incidentStats,
  }
}

export {
  calculateMonitorStats,
  calculateIncidentStats,
  calculateIncidentStats as calculateIncidentDistribution,
  calculateUptimeMetrics,
  calculateLatencyMetrics,
  calculateTotalChecks,
  buildMonitorPerformanceRows,
}
