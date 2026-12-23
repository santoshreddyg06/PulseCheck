import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Plus,
  Search,
  Server,
  AlertTriangle,
  CheckCircle2,
  X,
} from 'lucide-react'
import {
  addMonitor,
  updateMonitor,
  toggleMonitorStatus,
  deleteMonitor,
  selectMonitors,
} from '../store/monitorsSlice'
import { formatInterval, getDisplayHost } from '../data/monitoringData'
import MonitorSummaryCards from '../components/monitors/MonitorSummaryCards'
import MonitorStatusBadge from '../components/monitors/MonitorStatusBadge'
import MonitorActionsMenu from '../components/monitors/MonitorActionsMenu'
import MonitorModal from '../components/monitors/MonitorModal'
import DeleteMonitorDialog from '../components/monitors/DeleteMonitorDialog'

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'operational', label: 'Operational' },
  { key: 'degraded', label: 'Degraded' },
  { key: 'paused', label: 'Paused' },
]

function Monitors() {
  const dispatch = useDispatch()
  const monitors = useSelector(selectMonitors)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [modalState, setModalState] = useState({ open: false, monitor: null })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [feedback, setFeedback] = useState(null)

  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(null), 3200)
    return () => clearTimeout(timer)
  }, [feedback])

  const counts = useMemo(
    () => ({
      all: monitors.length,
      operational: monitors.filter((m) => m.status === 'operational').length,
      degraded: monitors.filter(
        (m) => m.status === 'degraded' || m.status === 'down'
      ).length,
      paused: monitors.filter((m) => m.status === 'paused').length,
    }),
    [monitors]
  )

  const filteredMonitors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const rank = { down: 0, degraded: 1, operational: 2, paused: 3 }

    return [...monitors]
      .filter((monitor) => {
        if (statusFilter === 'degraded') {
          if (monitor.status !== 'degraded' && monitor.status !== 'down') {
            return false
          }
        } else if (statusFilter !== 'all' && monitor.status !== statusFilter) {
          return false
        }

        if (!query) return true
        return (
          monitor.name.toLowerCase().includes(query) ||
          monitor.url.toLowerCase().includes(query) ||
          monitor.method.toLowerCase().includes(query)
        )
      })
      .sort((a, b) => (rank[a.status] ?? 4) - (rank[b.status] ?? 4))
  }, [monitors, searchQuery, statusFilter])

  const handleOpenAdd = () => {
    setModalState({ open: true, monitor: null })
  }

  const handleOpenEdit = (monitor) => {
    setModalState({ open: true, monitor })
  }

  const handleSaveMonitor = (payload) => {
    if (payload.id) {
      dispatch(updateMonitor(payload))
      setFeedback(`Updated "${payload.name}".`)
    } else {
      dispatch(addMonitor(payload))
      setFeedback(`Added "${payload.name}" to your monitors.`)
    }
    setModalState({ open: false, monitor: null })
  }

  const handleTogglePause = (monitor) => {
    dispatch(toggleMonitorStatus(monitor.id))
    const willPause = monitor.status !== 'paused'
    setFeedback(
      willPause
        ? `Paused checks for "${monitor.name}".`
        : `Resumed checks for "${monitor.name}".`
    )
  }

  const handleConfirmDelete = (id) => {
    const targetName = deleteTarget?.name || 'monitor'
    dispatch(deleteMonitor(id))
    setDeleteTarget(null)
    setFeedback(`Deleted "${targetName}".`)
  }

  const hasActiveFilters = searchQuery.trim().length > 0 || statusFilter !== 'all'

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text)]">
              Monitors
            </h2>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
              Mock data
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Register, filter, pause, and manage your monitored websites and REST APIs.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-sm font-medium transition-colors shadow-sm shrink-0 self-start sm:self-auto"
        >
          <Plus size={16} strokeWidth={2.2} />
          <span>Add Monitor</span>
        </button>
      </div>

      {/* Inline feedback banner */}
      {feedback && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border border-[var(--success)]/25 bg-[var(--success-soft)] text-sm text-[var(--success)]"
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 size={16} className="shrink-0" />
            <span className="truncate font-medium">{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="text-[var(--success)]/80 hover:text-[var(--success)] shrink-0"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <MonitorSummaryCards monitors={monitors} />

      {/* Monitors Table Card */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        {/* Search & Filter Toolbar */}
        <div className="p-4 sm:px-5 border-b border-[var(--border)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, URL, or method..."
              aria-label="Search monitors"
              className="w-full h-9 pl-9 pr-8 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[13px] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)]"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Filter monitors by status"
          >
            {STATUS_FILTERS.map((filter) => {
              const isActive = statusFilter === filter.key
              return (
                <button
                  key={filter.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setStatusFilter(filter.key)}
                  className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium border transition-colors ${
                    isActive
                      ? 'bg-[var(--surface-active)] text-[var(--primary)] border-[var(--primary)]/30'
                      : 'bg-[var(--bg)] text-[var(--text-secondary)] border-[var(--border)] hover:text-[var(--text)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  <span>{filter.label}</span>
                  <span
                    className={`font-mono-num text-[11px] ${
                      isActive ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'
                    }`}
                  >
                    {counts[filter.key]}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Table */}
        {filteredMonitors.length > 0 ? (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[680px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--text-muted)]">
                  <th className="py-3 pl-5 pr-4">Monitor</th>
                  <th className="py-3 px-4">URL</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Response Time</th>
                  <th className="py-3 px-4 text-right">Interval</th>
                  <th className="py-3 pl-4 pr-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredMonitors.map((monitor) => {
                  const isDegraded =
                    monitor.status === 'degraded' || monitor.status === 'down'
                  const isPaused = monitor.status === 'paused'

                  return (
                    <tr
                      key={monitor.id}
                      className={`transition-colors border-l-[3px] ${
                        isDegraded
                          ? 'border-l-[var(--warning)] bg-[var(--warning-soft)]/30 hover:bg-[var(--warning-soft)]/45'
                          : isPaused
                            ? 'border-l-transparent opacity-80 hover:opacity-100 hover:bg-[var(--surface-hover)]'
                            : 'border-l-transparent hover:bg-[var(--surface-hover)]'
                      }`}
                    >
                      <td className="py-3.5 pl-4 pr-4 align-middle">
                        <div className="flex items-center gap-2">
                          <span className="text-[13.5px] font-medium text-[var(--text)]">
                            {monitor.name}
                          </span>
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium font-mono-num bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
                            {monitor.method}
                          </span>
                        </div>
                        {monitor.issue && !isPaused ? (
                          <p className="mt-1 text-[11.5px] font-medium text-[var(--warning)] inline-flex items-center gap-1">
                            <AlertTriangle size={12} />
                            <span>{monitor.issue}</span>
                          </p>
                        ) : (
                          <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
                            {monitor.lastChecked}
                          </p>
                        )}
                      </td>

                      <td className="py-3.5 px-4 align-middle">
                        <a
                          href={monitor.url}
                          target="_blank"
                          rel="noreferrer"
                          title={monitor.url}
                          className="text-[12.5px] font-mono-num text-[var(--text-secondary)] hover:text-[var(--primary)] transition-colors truncate block max-w-[240px]"
                        >
                          {getDisplayHost(monitor.url)}
                        </a>
                      </td>

                      <td className="py-3.5 px-4 align-middle">
                        <MonitorStatusBadge status={monitor.status} />
                      </td>

                      <td
                        className={`py-3.5 px-4 text-right text-[13px] font-mono-num whitespace-nowrap align-middle ${
                          isDegraded
                            ? 'text-[var(--warning)] font-medium'
                            : isPaused
                              ? 'text-[var(--text-muted)]'
                              : 'text-[var(--text)]'
                        }`}
                      >
                        {monitor.latency}
                      </td>

                      <td className="py-3.5 px-4 text-right text-[13px] font-mono-num text-[var(--text-secondary)] whitespace-nowrap align-middle">
                        {formatInterval(monitor.interval)}
                      </td>

                      <td className="py-3.5 pl-4 pr-5 text-right align-middle">
                        <MonitorActionsMenu
                          monitor={monitor}
                          onEdit={handleOpenEdit}
                          onTogglePause={handleTogglePause}
                          onDelete={setDeleteTarget}
                        />
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-14 flex flex-col items-center justify-center text-center">
            <div className="w-11 h-11 rounded-xl bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)] flex items-center justify-center mb-3.5">
              <Server size={20} strokeWidth={1.8} />
            </div>
            <h3 className="text-sm font-semibold text-[var(--text)]">
              {hasActiveFilters ? 'No matching monitors' : 'No monitors yet'}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] max-w-sm">
              {hasActiveFilters
                ? 'Try clearing your search query or selecting a different status filter.'
                : 'Add your first website or REST API endpoint to start tracking uptime.'}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setStatusFilter('all')
                }}
                className="mt-4 h-9 px-4 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-xs sm:text-sm font-medium text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
              >
                Reset filters
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenAdd}
                className="mt-4 inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs sm:text-sm font-medium transition-colors"
              >
                <Plus size={15} />
                <span>Add Monitor</span>
              </button>
            )}
          </div>
        )}
      </section>

      {/* Add / Edit Modal */}
      {modalState.open && (
        <MonitorModal
          key={modalState.monitor?.id || 'new'}
          monitor={modalState.monitor}
          onClose={() => setModalState({ open: false, monitor: null })}
          onSave={handleSaveMonitor}
        />
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <DeleteMonitorDialog
          monitor={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  )
}

export default Monitors
