import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Plus, CheckCircle2, AlertCircle, X } from 'lucide-react'
import { selectCurrentUserId } from '../store/authSlice'
import { calculateMonitorStats } from '../utils/metrics'
import {
  addMonitor,
  updateMonitor,
  pauseMonitor,
  resumeMonitor,
  deleteMonitor,
  selectMonitors,
} from '../store/monitorsSlice'
import MonitorSummaryCards from '../components/monitors/MonitorSummaryCards'
import MonitorFilters from '../components/monitors/MonitorFilters'
import MonitorTable from '../components/monitors/MonitorTable'
import MonitorModal from '../components/monitors/MonitorModal'
import DeleteMonitorDialog from '../components/monitors/DeleteMonitorDialog'

function Monitors() {
  const dispatch = useDispatch()
  const currentUserId = useSelector(selectCurrentUserId)
  const monitors = useSelector(selectMonitors)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [modalState, setModalState] = useState({ open: false, monitor: null })
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(timer)
  }, [toast])

  const counts = useMemo(() => {
    const stats = calculateMonitorStats(monitors)
    return {
      all: stats.total,
      operational: stats.operational,
      degraded: stats.affected,
      pending: stats.pending,
      paused: stats.paused,
    }
  }, [monitors])

  const filteredMonitors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const rank = { down: 0, degraded: 1, operational: 2, pending: 3, paused: 4 }

    return [...monitors]
      .filter((monitor) => {
        if (statusFilter === 'degraded') {
          if (monitor.status !== 'degraded' && monitor.status !== 'down') {
            return false
          }
        } else if (statusFilter !== 'all' && monitor.status !== statusFilter) {
          return false
        }

        if (typeFilter !== 'all' && (monitor.type || 'API') !== typeFilter) {
          return false
        }

        if (!query) return true
        return (
          monitor.name.toLowerCase().includes(query) ||
          monitor.url.toLowerCase().includes(query)
        )
      })
      .sort((a, b) => (rank[a.status] ?? 5) - (rank[b.status] ?? 5))
  }, [monitors, searchQuery, statusFilter, typeFilter])

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() })
  }

  const handleOpenAdd = () => {
    setModalState({ open: true, monitor: null })
  }

  const handleOpenEdit = (monitor) => {
    setModalState({ open: true, monitor })
  }

  const handleSaveMonitor = (payload) => {
    if (!currentUserId) return
    if (payload.id) {
      dispatch(updateMonitor({ ...payload, ownerId: currentUserId }))
      showToast(`Updated "${payload.name}".`)
    } else {
      dispatch(addMonitor({ ...payload, ownerId: currentUserId }))
      showToast(`Added "${payload.name}" as Pending (mock mode).`)
    }
    setModalState({ open: false, monitor: null })
  }

  const handlePause = (monitor) => {
    if (!currentUserId) return
    dispatch(pauseMonitor({ id: monitor.id, ownerId: currentUserId }))
    showToast(`Paused monitoring for "${monitor.name}".`)
  }

  const handleResume = (monitor) => {
    if (!currentUserId) return
    dispatch(resumeMonitor({ id: monitor.id, ownerId: currentUserId }))
    showToast(`Resumed monitoring for "${monitor.name}".`)
  }

  const handleConfirmDelete = (id) => {
    if (!currentUserId) return
    const targetName = deleteTarget?.name || 'monitor'
    dispatch(deleteMonitor({ id, ownerId: currentUserId }))
    setDeleteTarget(null)
    showToast(`Deleted "${targetName}".`)
  }

  const hasActiveFilters =
    searchQuery.trim().length > 0 || statusFilter !== 'all' || typeFilter !== 'all'

  const handleClearFilters = () => {
    setSearchQuery('')
    setStatusFilter('all')
    setTypeFilter('all')
  }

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
              Mock data · saved locally
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Register, search, filter, pause, and manage your website and REST API monitors.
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

      {/* Summary Cards */}
      <MonitorSummaryCards monitors={monitors} />

      {/* Search, Filters & Table */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        <MonitorFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          typeFilter={typeFilter}
          onTypeChange={setTypeFilter}
          counts={counts}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
        />

        <MonitorTable
          monitors={filteredMonitors}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
          onAddMonitor={handleOpenAdd}
          onEdit={handleOpenEdit}
          onPause={handlePause}
          onResume={handleResume}
          onDelete={setDeleteTarget}
        />
      </section>

      {/* Add / Edit Modal */}
      {modalState.open && (
        <MonitorModal
          key={modalState.monitor?.id || 'new'}
          monitor={modalState.monitor}
          existingMonitors={monitors}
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

      {/* Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 max-w-sm flex items-center gap-2.5 px-4 py-3 rounded-lg border shadow-xl text-sm font-medium ${
            toast.tone === 'error'
              ? 'bg-[var(--surface-elevated)] border-[var(--danger)]/40 text-[var(--danger)]'
              : 'bg-[var(--surface-elevated)] border-[var(--success)]/35 text-[var(--text)]'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertCircle size={17} className="text-[var(--danger)] shrink-0" />
          ) : (
            <CheckCircle2 size={17} className="text-[var(--success)] shrink-0" />
          )}
          <span className="truncate">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 text-[var(--text-muted)] hover:text-[var(--text)] shrink-0"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  )
}

export default Monitors
