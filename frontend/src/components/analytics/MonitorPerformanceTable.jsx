import { Link } from 'react-router-dom'
import { ArrowUpRight, Server } from 'lucide-react'
import MonitorStatusBadge from '../monitors/MonitorStatusBadge'

function DeletedBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap border bg-[var(--surface-elevated)] text-[var(--text-muted)] border-[var(--border-strong)]">
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0 bg-[var(--text-muted)]"
        aria-hidden="true"
      />
      Removed
    </span>
  )
}

function MonitorPerformanceTable({ rows }) {
  return (
    <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
      <div className="px-4 sm:px-5 py-4 border-b border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text)]">
            Monitor Performance Comparison
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Synced with live Redux monitor and incident state
          </p>
        </div>
        <Link
          to="/monitors"
          className="inline-flex items-center gap-0.5 text-xs font-medium text-[var(--primary)] hover:underline shrink-0"
        >
          <span>Manage monitors</span>
          <ArrowUpRight size={13} />
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="px-6 py-12 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-lg bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)] flex items-center justify-center mb-3">
            <Server size={18} />
          </div>
          <p className="text-sm font-medium text-[var(--text)]">
            No monitors available
          </p>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Add a monitor to compare uptime, latency, and incident history.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="hidden md:block w-full overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                  <th className="py-3 pl-5 pr-4">Monitor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Uptime</th>
                  <th className="py-3 px-4 text-right">Avg Response</th>
                  <th className="py-3 pl-4 pr-5 text-right">Incidents</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {rows.map((row) => {
                  const isDown = row.status === 'down'
                  const isDegraded = row.status === 'degraded'
                  const isMuted =
                    row.isPaused || row.isPending || row.isDeleted

                  return (
                    <tr
                      key={row.id}
                      className={`transition-colors border-l-[3px] ${
                        isDown
                          ? 'border-l-[var(--danger)] bg-[var(--danger-soft)]/25 hover:bg-[var(--danger-soft)]/40'
                          : isDegraded
                            ? 'border-l-[var(--warning)] bg-[var(--warning-soft)]/25 hover:bg-[var(--warning-soft)]/40'
                            : isMuted
                              ? 'border-l-transparent opacity-80 hover:opacity-100 hover:bg-[var(--surface-hover)]'
                              : 'border-l-transparent hover:bg-[var(--surface-hover)]'
                      }`}
                    >
                      <td className="py-3.5 pl-4 pr-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[13.5px] font-medium text-[var(--text)]">
                            {row.name}
                          </span>
                          {row.isDeleted && (
                            <span className="text-[10.5px] text-[var(--text-muted)]">
                              (Historical reference)
                            </span>
                          )}
                        </div>
                        {row.url && (
                          <p className="mt-0.5 text-xs text-[var(--text-muted)] font-mono-num truncate max-w-[300px]">
                            {row.url}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {row.isDeleted ? (
                          <DeletedBadge />
                        ) : (
                          <MonitorStatusBadge status={row.status} />
                        )}
                      </td>

                      <td
                        className={`py-3.5 px-4 text-right text-[13px] font-medium font-mono-num whitespace-nowrap ${
                          isDown
                            ? 'text-[var(--danger)]'
                            : isDegraded
                              ? 'text-[var(--warning)]'
                              : isMuted
                                ? 'text-[var(--text-muted)]'
                                : 'text-[var(--text)]'
                        }`}
                      >
                        {row.uptime}
                      </td>

                      <td
                        className={`py-3.5 px-4 text-right text-[13px] font-mono-num whitespace-nowrap ${
                          isDown
                            ? 'text-[var(--danger)] font-medium'
                            : isDegraded
                              ? 'text-[var(--warning)] font-medium'
                              : isMuted
                                ? 'text-[var(--text-muted)]'
                                : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {row.avgResponseTime}
                      </td>

                      <td className="py-3.5 pl-4 pr-5 text-right text-[13px] font-mono-num whitespace-nowrap">
                        <span
                          className={
                            row.openIncidentCount > 0
                              ? 'text-[var(--warning)] font-semibold'
                              : 'text-[var(--text-secondary)]'
                          }
                        >
                          {row.incidentCount}
                        </span>
                        {row.openIncidentCount > 0 && (
                          <span className="ml-1.5 text-[11px] text-[var(--warning)]">
                            ({row.openIncidentCount} open)
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-[var(--border)]">
            {rows.map((row) => {
              const isDown = row.status === 'down'
              const isDegraded = row.status === 'degraded'
              const isMuted = row.isPaused || row.isPending || row.isDeleted

              return (
                <div
                  key={row.id}
                  className={`p-4 space-y-2.5 border-l-[3px] ${
                    isDown
                      ? 'border-l-[var(--danger)] bg-[var(--danger-soft)]/20'
                      : isDegraded
                        ? 'border-l-[var(--warning)] bg-[var(--warning-soft)]/20'
                        : isMuted
                          ? 'border-l-transparent opacity-85'
                          : 'border-l-transparent'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-[var(--text)] truncate">
                        {row.name}
                      </p>
                      {row.url && (
                        <p className="text-xs font-mono-num text-[var(--text-muted)] truncate">
                          {row.url}
                        </p>
                      )}
                    </div>
                    {row.isDeleted ? (
                      <DeletedBadge />
                    ) : (
                      <MonitorStatusBadge status={row.status} />
                    )}
                  </div>

                  <dl className="grid grid-cols-3 gap-3 pt-2 border-t border-[var(--border)] text-xs">
                    <div>
                      <dt className="text-[var(--text-muted)]">Uptime</dt>
                      <dd className="mt-0.5 font-mono-num font-medium text-[var(--text)]">
                        {row.uptime}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Avg Resp</dt>
                      <dd className="mt-0.5 font-mono-num font-medium text-[var(--text)]">
                        {row.avgResponseTime}
                      </dd>
                    </div>
                    <div className="text-right">
                      <dt className="text-[var(--text-muted)]">Incidents</dt>
                      <dd
                        className={`mt-0.5 font-mono-num font-medium ${
                          row.openIncidentCount > 0
                            ? 'text-[var(--warning)]'
                            : 'text-[var(--text)]'
                        }`}
                      >
                        {row.incidentCount}
                        {row.openIncidentCount > 0
                          ? ` (${row.openIncidentCount})`
                          : ''}
                      </dd>
                    </div>
                  </dl>
                </div>
              )
            })}
          </div>
        </>
      )}
    </section>
  )
}

export default MonitorPerformanceTable
