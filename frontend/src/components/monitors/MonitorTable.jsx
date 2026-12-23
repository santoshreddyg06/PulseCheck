import { AlertTriangle, Globe, Webhook, Server, Plus } from 'lucide-react'
import { formatInterval, getDisplayHost } from '../../data/monitoringData'
import MonitorStatusBadge from './MonitorStatusBadge'
import MonitorActionsMenu from './MonitorActionsMenu'

function TypePill({ type }) {
  const isWebsite = type === 'Website'
  const Icon = isWebsite ? Globe : Webhook

  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11.5px] font-medium bg-[var(--surface-elevated)] text-[var(--text-secondary)] border border-[var(--border)] whitespace-nowrap">
      <Icon size={12} className="text-[var(--text-muted)] shrink-0" />
      {type || 'API'}
    </span>
  )
}

function MonitorTable({
  monitors,
  hasActiveFilters,
  onClearFilters,
  onAddMonitor,
  onEdit,
  onPause,
  onResume,
  onDelete,
}) {
  if (monitors.length === 0) {
    return (
      <div className="px-6 py-14 flex flex-col items-center justify-center text-center">
        <div className="w-11 h-11 rounded-xl bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)] flex items-center justify-center mb-3.5">
          <Server size={20} strokeWidth={1.8} />
        </div>
        <h3 className="text-sm font-semibold text-[var(--text)]">
          {hasActiveFilters ? 'No matching monitors' : 'No monitors yet'}
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] max-w-sm">
          {hasActiveFilters
            ? 'Try adjusting your search query, status tab, or monitor type filter.'
            : 'Add your first website or REST API endpoint to start managing uptime checks.'}
        </p>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 h-9 px-4 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-xs sm:text-sm font-medium text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
          >
            Clear filters
          </button>
        ) : (
          <button
            type="button"
            onClick={onAddMonitor}
            className="mt-4 inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs sm:text-sm font-medium transition-colors"
          >
            <Plus size={15} />
            <span>Add Monitor</span>
          </button>
        )}
      </div>
    )
  }

  return (
    <>
      {/* Desktop / Tablet Table */}
      <div className="hidden md:block w-full overflow-x-auto">
        <table className="w-full min-w-[880px] text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border)] text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
              <th className="py-3 pl-5 pr-3">Name</th>
              <th className="py-3 px-3">URL</th>
              <th className="py-3 px-3">Type</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 text-right">Response Time</th>
              <th className="py-3 px-3 text-right">Uptime</th>
              <th className="py-3 px-3 text-right">Interval</th>
              <th className="py-3 px-3 text-right">Last Checked</th>
              <th className="py-3 pl-3 pr-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {monitors.map((monitor) => {
              const isDown = monitor.status === 'down'
              const isDegraded = monitor.status === 'degraded'
              const isPaused = monitor.status === 'paused'
              const isPending = monitor.status === 'pending'

              return (
                <tr
                  key={monitor.id}
                  className={`transition-colors border-l-[3px] ${
                    isDown
                      ? 'border-l-[var(--danger)] bg-[var(--danger-soft)]/25 hover:bg-[var(--danger-soft)]/40'
                      : isDegraded
                        ? 'border-l-[var(--warning)] bg-[var(--warning-soft)]/30 hover:bg-[var(--warning-soft)]/45'
                        : isPaused
                          ? 'border-l-transparent opacity-80 hover:opacity-100 hover:bg-[var(--surface-hover)]'
                          : 'border-l-transparent hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <td className="py-3.5 pl-4 pr-3 align-middle">
                    <div className="flex items-center gap-2">
                      <span className="text-[13.5px] font-medium text-[var(--text)] whitespace-nowrap">
                        {monitor.name}
                      </span>
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium font-mono-num bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
                        {monitor.method}
                      </span>
                    </div>
                    {monitor.issue && !isPaused && (
                      <p
                        className={`mt-1 text-[11.5px] font-medium inline-flex items-center gap-1 ${
                          isDown ? 'text-[var(--danger)]' : 'text-[var(--warning)]'
                        }`}
                      >
                        <AlertTriangle size={12} />
                        <span>{monitor.issue}</span>
                      </p>
                    )}
                  </td>

                  <td className="py-3.5 px-3 align-middle">
                    <a
                      href={monitor.url}
                      target="_blank"
                      rel="noreferrer"
                      title={monitor.url}
                      className="text-[12.5px] font-mono-num text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors truncate block max-w-[210px]"
                    >
                      {getDisplayHost(monitor.url)}
                    </a>
                  </td>

                  <td className="py-3.5 px-3 align-middle">
                    <TypePill type={monitor.type} />
                  </td>

                  <td className="py-3.5 px-3 align-middle">
                    <MonitorStatusBadge status={monitor.status} />
                  </td>

                  <td
                    className={`py-3.5 px-3 text-right text-[13px] font-mono-num whitespace-nowrap align-middle ${
                      isDown
                        ? 'text-[var(--danger)] font-medium'
                        : isDegraded
                          ? 'text-[var(--warning)] font-medium'
                          : isPaused || isPending
                            ? 'text-[var(--text-muted)]'
                            : 'text-[var(--text)]'
                    }`}
                  >
                    {monitor.latency}
                  </td>

                  <td
                    className={`py-3.5 px-3 text-right text-[13px] font-medium font-mono-num whitespace-nowrap align-middle ${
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

                  <td className="py-3.5 px-3 text-right text-[13px] font-mono-num text-[var(--text-secondary)] whitespace-nowrap align-middle">
                    {formatInterval(monitor.interval)}
                  </td>

                  <td className="py-3.5 px-3 text-right text-[12px] text-[var(--text-muted)] whitespace-nowrap align-middle">
                    {monitor.lastChecked}
                  </td>

                  <td className="py-3.5 pl-3 pr-5 text-right align-middle">
                    <MonitorActionsMenu
                      monitor={monitor}
                      onEdit={onEdit}
                      onPause={onPause}
                      onResume={onResume}
                      onDelete={onDelete}
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-[var(--border)]">
        {monitors.map((monitor) => {
          const isDown = monitor.status === 'down'
          const isDegraded = monitor.status === 'degraded'
          const isPaused = monitor.status === 'paused'

          return (
            <article
              key={monitor.id}
              className={`p-4 space-y-3 border-l-[3px] ${
                isDown
                  ? 'border-l-[var(--danger)] bg-[var(--danger-soft)]/20'
                  : isDegraded
                    ? 'border-l-[var(--warning)] bg-[var(--warning-soft)]/25'
                    : isPaused
                      ? 'border-l-transparent opacity-85'
                      : 'border-l-transparent'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <h3 className="text-sm font-medium text-[var(--text)] truncate">
                      {monitor.name}
                    </h3>
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium font-mono-num bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
                      {monitor.method}
                    </span>
                  </div>
                  <a
                    href={monitor.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 block text-xs font-mono-num text-[var(--text-secondary)] hover:text-[var(--primary)] truncate"
                  >
                    {getDisplayHost(monitor.url)}
                  </a>
                </div>

                <MonitorActionsMenu
                  monitor={monitor}
                  onEdit={onEdit}
                  onPause={onPause}
                  onResume={onResume}
                  onDelete={onDelete}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <MonitorStatusBadge status={monitor.status} />
                <TypePill type={monitor.type} />
              </div>

              {monitor.issue && !isPaused && (
                <p
                  className={`text-[11.5px] font-medium inline-flex items-center gap-1 ${
                    isDown ? 'text-[var(--danger)]' : 'text-[var(--warning)]'
                  }`}
                >
                  <AlertTriangle size={12} />
                  <span>{monitor.issue}</span>
                </p>
              )}

              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 pt-2 border-t border-[var(--border)] text-xs">
                <div>
                  <dt className="text-[var(--text-muted)]">Response Time</dt>
                  <dd
                    className={`mt-0.5 font-mono-num font-medium ${
                      isDown
                        ? 'text-[var(--danger)]'
                        : isDegraded
                          ? 'text-[var(--warning)]'
                          : 'text-[var(--text)]'
                    }`}
                  >
                    {monitor.latency}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Uptime</dt>
                  <dd
                    className={`mt-0.5 font-mono-num font-medium ${
                      isDown
                        ? 'text-[var(--danger)]'
                        : isDegraded
                          ? 'text-[var(--warning)]'
                          : 'text-[var(--text)]'
                    }`}
                  >
                    {monitor.uptime}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Interval</dt>
                  <dd className="mt-0.5 font-mono-num text-[var(--text-secondary)]">
                    {formatInterval(monitor.interval)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[var(--text-muted)]">Last Checked</dt>
                  <dd className="mt-0.5 text-[var(--text-secondary)]">
                    {monitor.lastChecked}
                  </dd>
                </div>
              </dl>
            </article>
          )
        })}
      </div>
    </>
  )
}

export default MonitorTable
