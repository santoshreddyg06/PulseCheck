import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts'

function SeverityTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const entry = payload[0].payload

  return (
    <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-2 shadow-lg">
      <div className="flex items-center gap-2 text-xs">
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ backgroundColor: entry.color }}
          aria-hidden="true"
        />
        <span className="text-[var(--text-secondary)]">{entry.name}</span>
        <span className="font-mono-num font-semibold text-[var(--text)]">
          {entry.value}
        </span>
      </div>
    </div>
  )
}

function IncidentAnalytics({ distribution }) {
  const nonZeroSeverity = distribution.bySeverity.filter((item) => item.value > 0)

  const summaryTiles = [
    { label: 'Total', value: distribution.total, tone: 'text-[var(--text)]' },
    {
      label: 'Open',
      value: distribution.active,
      tone: distribution.active > 0 ? 'text-[var(--warning)]' : 'text-[var(--text)]',
    },
    { label: 'Resolved', value: distribution.resolved, tone: 'text-[var(--success)]' },
    {
      label: 'Critical',
      value: distribution.critical,
      tone: distribution.critical > 0 ? 'text-[var(--danger)]' : 'text-[var(--text)]',
    },
  ]

  return (
    <section className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text)]">
            Incident Analytics
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Live breakdown from Redux incident records
          </p>
        </div>
        <Link
          to="/incidents"
          className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--primary)] hover:underline shrink-0"
        >
          <span>View all</span>
          <ArrowUpRight size={13} />
        </Link>
      </div>

      {/* Compact metric tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-5">
        {summaryTiles.map((tile) => (
          <div
            key={tile.label}
            className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5"
          >
            <p className="text-[11px] font-medium text-[var(--text-muted)]">
              {tile.label}
            </p>
            <p className={`mt-1 text-lg font-semibold font-mono-num ${tile.tone}`}>
              {tile.value}
            </p>
          </div>
        ))}
      </div>

      {/* Severity Donut + Legend */}
      <div className="flex-1 flex flex-col sm:flex-row items-center gap-6">
        {nonZeroSeverity.length === 0 ? (
          <div className="w-full py-10 text-center text-sm text-[var(--text-muted)]">
            No incidents recorded yet.
          </div>
        ) : (
          <>
            <div className="relative h-[180px] w-[180px] shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZeroSeverity}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={54}
                    outerRadius={78}
                    paddingAngle={nonZeroSeverity.length > 1 ? 3 : 0}
                    stroke="none"
                    isAnimationActive={false}
                  >
                    {nonZeroSeverity.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<SeverityTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-semibold font-mono-num text-[var(--text)] leading-none">
                  {distribution.total}
                </span>
                <span className="mt-1 text-[11px] text-[var(--text-muted)]">
                  Incidents
                </span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                Severity Distribution
              </p>
              {distribution.bySeverity.map((item) => {
                const pct =
                  distribution.total > 0
                    ? Math.round((item.value / distribution.total) * 100)
                    : 0
                return (
                  <div key={item.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-2 text-[var(--text-secondary)]">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                          aria-hidden="true"
                        />
                        {item.name}
                      </span>
                      <span className="font-mono-num text-[var(--text)] font-medium">
                        {item.value}{' '}
                        <span className="text-[var(--text-muted)] font-normal">
                          ({pct}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[var(--surface-elevated)] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: item.color,
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default IncidentAnalytics
