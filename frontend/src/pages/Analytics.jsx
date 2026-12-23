import { useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { selectMonitors } from '../store/monitorsSlice'
import { selectIncidents } from '../store/incidentsSlice'
import {
  DEFAULT_DATE_RANGE,
  getSharedMetrics,
  buildMonitorPerformanceRows,
} from '../data/analyticsData'
import AnalyticsDateFilter from '../components/analytics/AnalyticsDateFilter'
import AnalyticsSummaryCards from '../components/analytics/AnalyticsSummaryCards'
import UptimeChart from '../components/analytics/UptimeChart'
import ResponseTimeChart from '../components/analytics/ResponseTimeChart'
import IncidentAnalytics from '../components/analytics/IncidentAnalytics'
import MonitorPerformanceTable from '../components/analytics/MonitorPerformanceTable'

function Analytics() {
  const [dateRange, setDateRange] = useState(DEFAULT_DATE_RANGE)
  const monitors = useSelector(selectMonitors)
  const incidents = useSelector(selectIncidents)

  const {
    rangeData,
    uptimeMetrics,
    latencyMetrics,
    checkMetrics,
    incidentStats,
  } = useMemo(
    () => getSharedMetrics(dateRange, monitors, incidents),
    [dateRange, monitors, incidents]
  )

  const performanceRows = useMemo(
    () => buildMonitorPerformanceRows(monitors, incidents),
    [monitors, incidents]
  )

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text)]">
              Analytics
            </h2>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
              Mock historical data
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Historical uptime trends, latency spread, and incident distribution across your services.
          </p>
        </div>

        <AnalyticsDateFilter value={dateRange} onChange={setDateRange} />
      </div>

      {/* KPI Cards */}
      <AnalyticsSummaryCards
        uptimeMetrics={uptimeMetrics}
        latencyMetrics={latencyMetrics}
        checkMetrics={checkMetrics}
        incidentStats={incidentStats}
        comparisonLabel={rangeData.comparisonLabel}
      />

      {/* Uptime & Response-Time Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <UptimeChart
          points={rangeData.points}
          rangeLabel={rangeData.label}
          averageFormatted={uptimeMetrics.formattedAverage}
        />
        <ResponseTimeChart
          points={rangeData.points}
          latencyMetrics={latencyMetrics}
          rangeLabel={rangeData.label}
        />
      </div>

      {/* Incident Analytics + Monitor Performance */}
      <IncidentAnalytics distribution={incidentStats} />
      <MonitorPerformanceTable rows={performanceRows} />
    </div>
  )
}

export default Analytics
