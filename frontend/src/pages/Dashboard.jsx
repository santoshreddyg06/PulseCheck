import { useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import {
  Activity,
  Server,
  Clock,
  AlertTriangle,
  Plus,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'
import {
  formatTimestamp,
  resolveIncidentMonitor,
} from '../data/monitoringData'
import {
  ANALYTICS_DATE_RANGES,
  DEFAULT_DATE_RANGE,
  getSharedMetrics,
} from '../data/analyticsData'
import { selectMonitors } from '../store/monitorsSlice'
import { selectIncidents } from '../store/incidentsSlice'
import MonitorStatusBadge from '../components/monitors/MonitorStatusBadge'

const toneStyles = {
  success: 'bg-[var(--success-soft)] text-[var(--success)]',
  primary: 'bg-[var(--primary-soft)] text-[var(--primary)]',
  warning: 'bg-[var(--warning-soft)] text-[var(--warning)]',
  danger: 'bg-[var(--danger-soft)] text-[var(--danger)]',
  neutral: 'bg-[var(--surface-elevated)] text-[var(--text-secondary)]',
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-2 shadow-lg">
      <p className="text-[11px] font-medium text-[var(--text-muted)] mb-0.5">
        {label}
      </p>
      <p className="text-sm font-semibold text-[var(--text)] font-mono-num">
        {payload[0].value} ms
      </p>
    </div>
  )
}

function Dashboard() {
  const [range, setRange] = useState(DEFAULT_DATE_RANGE)
  const monitors = useSelector(selectMonitors)
  const incidents = useSelector(selectIncidents)

  const {
    rangeData,
    uptimeMetrics,
    latencyMetrics,
    checkMetrics,
    monitorStats,
    incidentStats,
  } = useMemo(
    () => getSharedMetrics(range, monitors, incidents),
    [range, monitors, incidents]
  )

  const chartData = rangeData.points

  const recentIncidents = [...incidents]
    .sort((a, b) => {
      const rank = { open: 0, investigating: 1, resolved: 2 }
      const diff = (rank[a.status] ?? 3) - (rank[b.status] ?? 3)
      if (diff !== 0) return diff
      return new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
    })
    .slice(0, 4)

  const monitorNote = [
    `${monitorStats.operational} operational`,
    monitorStats.degraded > 0 ? `${monitorStats.degraded} degraded` : null,
    monitorStats.down > 0 ? `${monitorStats.down} down` : null,
    monitorStats.pending > 0 ? `${monitorStats.pending} pending` : null,
    monitorStats.paused > 0 ? `${monitorStats.paused} paused` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const stats = [
    {
      label: 'Overall Uptime',
      value: uptimeMetrics.formattedAverage,
      note: `${uptimeMetrics.formattedDelta} ${rangeData.comparisonLabel}`,
      noteClass:
        uptimeMetrics.isImproved === true
          ? 'text-[var(--success)]'
          : uptimeMetrics.isImproved === false
            ? 'text-[var(--warning)]'
            : 'text-[var(--text-muted)]',
      icon: Activity,
      tone: 'success',
      highlight: false,
    },
    {
      label: 'Active Monitors',
      value: String(monitorStats.active),
      note: monitorNote,
      noteClass:
        monitorStats.affected > 0
          ? 'text-[var(--warning)]'
          : 'text-[var(--text-muted)]',
      icon: Server,
      tone: 'primary',
      highlight: false,
    },
    {
      label: 'Avg Response Time',
      value: latencyMetrics.formattedAvg,
      note: `${checkMetrics.formattedTotal} checks · ${rangeData.shortLabel}`,
      icon: Clock,
      tone: 'neutral',
      highlight: false,
    },
    {
      label: 'Open Incidents',
      value: String(incidentStats.active),
      note:
        incidentStats.active > 0
          ? `${incidentStats.total} total · needs attention`
          : 'No active incidents',
      noteClass:
        incidentStats.active > 0
          ? 'text-[var(--warning)]'
          : 'text-[var(--success)]',
      icon: AlertTriangle,
      tone: incidentStats.active > 0 ? 'warning' : 'success',
      highlight: incidentStats.active > 0,
    },
  ]

  // Sort degraded/down services first and paused last so issues stand out immediately.
  const orderedMonitors = [...monitors].sort((a, b) => {
    const rank = { down: 0, degraded: 1, operational: 2, pending: 3, paused: 4 }
    return (rank[a.status] ?? 5) - (rank[b.status] ?? 5)
  })

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text)]">
              Monitoring Overview
            </h2>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
              Preview data
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Real-time health, latency trends, and active incidents across your services.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Segmented timeframe toggle */}
          <div
            className="inline-flex items-center p-1 rounded-lg border border-[var(--border)] bg-[var(--surface)]"
            role="tablist"
            aria-label="Chart time range"
          >
            {ANALYTICS_DATE_RANGES.map((option) => (
              <button
                key={option.key}
                type="button"
                role="tab"
                aria-selected={range === option.key}
                onClick={() => setRange(option.key)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                  range === option.key
                    ? 'bg-[var(--surface-active)] text-[var(--primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text)]'
                }`}
              >
                {option.shortLabel}
              </button>
            ))}
          </div>

          <Link
            to="/monitors"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs sm:text-sm font-medium transition-colors shadow-sm"
          >
            <Plus size={16} strokeWidth={2.2} />
            <span>Add Monitor</span>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div
              key={stat.label}
              className={`min-w-0 rounded-xl border bg-[var(--surface)] p-4 sm:p-5 transition-colors ${
                stat.highlight
                  ? 'border-[var(--warning)]/35 hover:border-[var(--warning)]/55'
                  : 'border-[var(--border)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-[13px] font-medium text-[var(--text-secondary)] truncate">
                  {stat.label}
                </p>
                <span
                  className={`inline-flex items-center justify-center w-8 h-8 rounded-lg shrink-0 ${toneStyles[stat.tone]}`}
                >
                  <Icon size={16} strokeWidth={1.9} />
                </span>
              </div>

              <p className="mt-2.5 sm:mt-3 text-2xl font-semibold tracking-tight text-[var(--text)] font-mono-num">
                {stat.value}
              </p>
              <p className={`mt-1 text-xs ${stat.noteClass || 'text-[var(--text-muted)]'}`}>
                {stat.note}
              </p>
            </div>
          )
        })}
      </section>

      {/* Main Content Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Response Time Chart */}
        <div className="lg:col-span-8 min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-5">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text)]">
                Response Time
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Average latency across {checkMetrics.formattedTotal} checks ({rangeData.label.toLowerCase()})
              </p>
            </div>
            <span className="text-xs font-medium text-[var(--text-secondary)] font-mono-num">
              Avg {latencyMetrics.formattedAvg}
            </span>
          </div>

          <div className="h-[210px] sm:h-[240px] w-full min-w-0">
            {chartData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-[var(--text-muted)]">
                No check history yet. Add a monitor to see latency trends.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="latencyGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    dy={8}
                  />
                  <YAxis
                    width={48}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                    tickFormatter={(value) => `${value}ms`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="avgLatency"
                    stroke="var(--primary)"
                    strokeWidth={2}
                    fill="url(#latencyGradient)"
                    isAnimationActive={false}
                    activeDot={{
                      r: 4,
                      fill: 'var(--primary)',
                      stroke: 'var(--surface)',
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Recent Incidents */}
        <div className="lg:col-span-4 min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-semibold text-[var(--text)]">
              Recent Incidents
            </h3>
            <Link
              to="/incidents"
              className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--primary)] hover:underline shrink-0"
            >
              <span>View all</span>
              <ArrowUpRight size={13} />
            </Link>
          </div>

          <div className="flex-1 flex flex-col gap-2">
            {recentIncidents.length === 0 ? (
              <div className="flex-1 flex items-center justify-center py-8 text-center text-xs text-[var(--text-muted)]">
                No incidents recorded for this account.
              </div>
            ) : (
              recentIncidents.map((incident) => {
                const isOpen = incident.status !== 'resolved'
                const isCritical = incident.severity === 'critical' && isOpen
                const monitor = resolveIncidentMonitor(incident, monitors)
                return (
                  <Link
                    key={incident.id}
                    to={`/incidents/${incident.id}`}
                    className={`flex items-start gap-3 rounded-lg p-3 border transition-colors ${
                      isCritical
                        ? 'bg-[var(--danger-soft)]/40 border-[var(--danger)]/25 hover:border-[var(--danger)]/45'
                        : isOpen
                          ? 'bg-[var(--warning-soft)]/45 border-[var(--warning)]/25 hover:border-[var(--warning)]/45'
                          : 'border-transparent hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <span className="mt-0.5 shrink-0">
                      {isOpen ? (
                        <AlertTriangle
                          size={15}
                          className={
                            isCritical
                              ? 'text-[var(--danger)]'
                              : 'text-[var(--warning)]'
                          }
                        />
                      ) : (
                        <CheckCircle2
                          size={15}
                          className="text-[var(--success)]"
                        />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-medium text-[var(--text)] leading-snug">
                        {incident.title}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-muted)]">
                        <span className="font-mono-num">{incident.id}</span>
                        <span>·</span>
                        <span className="truncate">{monitor.name}</span>
                        <span>·</span>
                        <span className="truncate">
                          {formatTimestamp(incident.startedAt)}
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })
            )}
          </div>
        </div>
      </section>

      {/* Monitored Services Table */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        <div className="px-4 sm:px-5 py-4 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text)]">
              Monitored Services
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {monitorStats.operational} healthy ·{' '}
              <span
                className={
                  monitorStats.affected > 0 ? 'text-[var(--warning)] font-medium' : ''
                }
              >
                {monitorStats.degraded} degraded
                {monitorStats.down > 0 ? ` · ${monitorStats.down} down` : ''}
              </span>
              {monitorStats.pending > 0 ? ` · ${monitorStats.pending} pending` : ''}
              {monitorStats.paused > 0 ? ` · ${monitorStats.paused} paused` : ''}
              {' '}— 24-hour heartbeat status
            </p>
          </div>
          <Link
            to="/monitors"
            className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--primary)] hover:underline shrink-0"
          >
            <span>Manage</span>
            <ArrowUpRight size={13} />
          </Link>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[540px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border)] text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                <th className="py-3 pl-5 pr-4">Service</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 hidden md:table-cell">Last 24 Checks</th>
                <th className="py-3 px-4 text-right">Uptime</th>
                <th className="py-3 pl-4 pr-5 text-right">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {orderedMonitors.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 px-5 text-center text-sm text-[var(--text-muted)]"
                  >
                    No monitors yet.{' '}
                    <Link
                      to="/monitors"
                      className="font-medium text-[var(--primary)] hover:underline"
                    >
                      Add your first monitor
                    </Link>{' '}
                    to start tracking uptime.
                  </td>
                </tr>
              ) : (
                orderedMonitors.map((monitor) => {
                const isUp = monitor.status === 'operational'
                const isDown = monitor.status === 'down'
                const isDegraded = monitor.status === 'degraded'
                const isPending = monitor.status === 'pending'
                const isPaused = monitor.status === 'paused'
                return (
                  <tr
                    key={monitor.id}
                    className={`transition-colors border-l-[3px] ${
                      isDown
                        ? 'border-l-[var(--danger)] bg-[var(--danger-soft)]/25 hover:bg-[var(--danger-soft)]/40'
                        : isDegraded
                          ? 'border-l-[var(--warning)] bg-[var(--warning-soft)]/30 hover:bg-[var(--warning-soft)]/50'
                          : isPaused
                            ? 'border-l-transparent opacity-75 hover:opacity-100 hover:bg-[var(--surface-hover)]'
                            : 'border-l-transparent hover:bg-[var(--surface-hover)]'
                    }`}
                  >
                    <td className="py-3.5 pl-4 pr-4">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2 h-2 rounded-full shrink-0 ${
                            isUp
                              ? 'bg-[var(--success)]'
                              : isDown
                                ? 'bg-[var(--danger)]'
                                : isPending
                                  ? 'bg-[var(--primary)]'
                                  : isPaused
                                    ? 'bg-[var(--text-muted)]'
                                    : 'bg-[var(--warning)]'
                          }`}
                          aria-hidden="true"
                        />
                        <p className="text-[13.5px] font-medium text-[var(--text)]">
                          {monitor.name}
                        </p>
                      </div>
                      <p className="mt-0.5 pl-4 text-xs text-[var(--text-muted)] font-mono-num break-all sm:break-normal sm:truncate sm:max-w-[320px]">
                        {monitor.url}
                      </p>
                      {monitor.issue && !isPaused && (
                        <p
                          className={`mt-1 pl-4 text-[11.5px] font-medium inline-flex items-center gap-1 ${
                            isDown ? 'text-[var(--danger)]' : 'text-[var(--warning)]'
                          }`}
                        >
                          <AlertTriangle size={12} />
                          <span>{monitor.issue}</span>
                        </p>
                      )}
                    </td>

                    <td className="py-3.5 px-4 align-top sm:align-middle">
                      <MonitorStatusBadge status={monitor.status} />
                    </td>

                    <td className="py-3.5 px-4 hidden md:table-cell align-middle">
                      <div
                        className="flex items-center gap-[3px]"
                        aria-label="24-check heartbeat history"
                      >
                        {monitor.ticks.map((tick, idx) => (
                          <span
                            key={idx}
                            title={
                              tick === 'up'
                                ? 'Check passed'
                                : tick === 'pending'
                                  ? 'Awaiting first check'
                                  : tick === 'paused'
                                    ? 'Check paused'
                                    : 'Elevated latency'
                            }
                            className={`w-1.5 rounded-full transition-opacity hover:opacity-100 ${
                              tick === 'up'
                                ? 'h-4 bg-[var(--success)]/70'
                                : tick === 'pending'
                                  ? 'h-3 bg-[var(--primary)]/40'
                                  : tick === 'paused'
                                    ? 'h-2.5 bg-[var(--border-strong)]'
                                    : 'h-6 bg-[var(--warning)]'
                            }`}
                          />
                        ))}
                      </div>
                    </td>

                    <td
                      className={`py-3.5 px-4 text-right text-[13px] font-medium font-mono-num whitespace-nowrap align-top sm:align-middle ${
                        isDown
                          ? 'text-[var(--danger)]'
                          : isDegraded
                            ? 'text-[var(--warning)]'
                            : isPaused || isPending
                              ? 'text-[var(--text-muted)]'
                              : 'text-[var(--text)]'
                      }`}
                    >
                      {monitor.uptime}
                    </td>

                    <td
                      className={`py-3.5 pl-4 pr-5 text-right text-[13px] font-mono-num whitespace-nowrap align-top sm:align-middle ${
                        isDown
                          ? 'text-[var(--danger)] font-medium'
                          : isDegraded
                            ? 'text-[var(--warning)] font-medium'
                            : isPaused || isPending
                              ? 'text-[var(--text-muted)]'
                              : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {monitor.latency}
                    </td>
                  </tr>
                )
              })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default Dashboard
