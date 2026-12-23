import { Link } from 'react-router-dom'
import { ArrowRight, AlertTriangle } from 'lucide-react'
import {
  formatTimestamp,
  resolveIncidentMonitor,
} from '../../data/monitoringData'
import IncidentStatusBadge from './IncidentStatusBadge'
import IncidentSeverityBadge from './IncidentSeverityBadge'

function IncidentTable({
  incidents,
  monitors,
  hasActiveFilters,
  onClearFilters,
}) {
  if (incidents.length === 0) {
    return (
      <div className="px-6 py-14 flex flex-col items-center justify-center text-center">
        <div className="w-11 h-11 rounded-xl bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)] flex items-center justify-center mb-3.5">
          <AlertTriangle size={20} strokeWidth={1.8} />
        </div>
        <h3 className="text-sm font-semibold text-[var(--text)]">
          {hasActiveFilters ? 'No matching incidents' : 'No incidents recorded'}
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] max-w-sm">
          {hasActiveFilters
            ? 'Try adjusting your search query, status tab, or severity filter.'
            : 'Service outages and threshold alerts will appear here when logged.'}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 h-9 px-4 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-xs sm:text-sm font-medium text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
          >
            Clear filters
          </button>
        )}
      </div>
    )
  }

  return (
    <>
      {/* Desktop / Tablet Table */}
      <div className="hidden md:block w-full overflow-x-auto">
        <table className="w-full min-w-[820px] text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border)] text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
              <th className="py-3 pl-5 pr-3">Incident</th>
              <th className="py-3 px-3">Affected Monitor</th>
              <th className="py-3 px-3">Severity</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3">Started At</th>
              <th className="py-3 px-3 text-right">Duration</th>
              <th className="py-3 pl-3 pr-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {incidents.map((incident) => {
              const monitor = resolveIncidentMonitor(incident, monitors)
              const isActive = incident.status !== 'resolved'
              const isCritical = incident.severity === 'critical' && isActive

              return (
                <tr
                  key={incident.id}
                  className={`transition-colors border-l-[3px] ${
                    isCritical
                      ? 'border-l-[var(--danger)] bg-[var(--danger-soft)]/25 hover:bg-[var(--danger-soft)]/40'
                      : isActive
                        ? 'border-l-[var(--warning)] bg-[var(--warning-soft)]/20 hover:bg-[var(--warning-soft)]/35'
                        : 'border-l-transparent hover:bg-[var(--surface-hover)]'
                  }`}
                >
                  <td className="py-3.5 pl-4 pr-3 align-middle">
                    <Link
                      to={`/incidents/${incident.id}`}
                      className="group block focus:outline-none"
                    >
                      <span className="text-[13.5px] font-medium text-[var(--text)] group-hover:text-[var(--primary)] transition-colors">
                        {incident.title}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] font-mono-num text-[var(--text-muted)]">
                        {incident.id}
                      </span>
                    </Link>
                  </td>

                  <td className="py-3.5 px-3 align-middle">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[13px] font-medium text-[var(--text)]">
                        {monitor.name}
                      </span>
                      {monitor.isDeleted && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
                          Removed
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3.5 px-3 align-middle">
                    <IncidentSeverityBadge severity={incident.severity} />
                  </td>

                  <td className="py-3.5 px-3 align-middle">
                    <IncidentStatusBadge status={incident.status} />
                  </td>

                  <td className="py-3.5 px-3 text-[12.5px] text-[var(--text-secondary)] font-mono-num whitespace-nowrap align-middle">
                    {formatTimestamp(incident.startedAt)}
                  </td>

                  <td className="py-3.5 px-3 text-right text-[12.5px] text-[var(--text-secondary)] font-mono-num whitespace-nowrap align-middle">
                    {incident.duration}
                  </td>

                  <td className="py-3.5 pl-3 pr-5 text-right align-middle">
                    <Link
                      to={`/incidents/${incident.id}`}
                      className="inline-flex items-center gap-1 h-8 px-3 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-xs font-medium text-[var(--text)] hover:border-[var(--border-strong)] hover:text-[var(--primary)] transition-colors whitespace-nowrap"
                    >
                      <span>View</span>
                      <ArrowRight size={13} />
                    </Link>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden divide-y divide-[var(--border)]">
        {incidents.map((incident) => {
          const monitor = resolveIncidentMonitor(incident, monitors)
          const isActive = incident.status !== 'resolved'
          const isCritical = incident.severity === 'critical' && isActive

          return (
            <Link
              key={incident.id}
              to={`/incidents/${incident.id}`}
              className={`block p-4 space-y-3 border-l-[3px] transition-colors ${
                isCritical
                  ? 'border-l-[var(--danger)] bg-[var(--danger-soft)]/20'
                  : isActive
                    ? 'border-l-[var(--warning)] bg-[var(--warning-soft)]/15'
                    : 'border-l-transparent hover:bg-[var(--surface-hover)]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text)] leading-snug">
                    {incident.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)] font-mono-num">
                    {incident.id} · {monitor.name}
                    {monitor.isDeleted ? ' (Removed)' : ''}
                  </p>
                </div>
                <ArrowRight size={16} className="text-[var(--text-muted)] shrink-0 mt-0.5" />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <IncidentSeverityBadge severity={incident.severity} />
                <IncidentStatusBadge status={incident.status} />
              </div>

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[var(--border)] text-xs text-[var(--text-muted)] font-mono-num">
                <span>{formatTimestamp(incident.startedAt)}</span>
                <span>{incident.duration}</span>
              </div>
            </Link>
          )
        })}
      </div>
    </>
  )
}

export default IncidentTable
