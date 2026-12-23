import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  ArrowLeft,
  AlertTriangle,
  ExternalLink,
  CheckCircle2,
  X,
  Clock,
  Activity,
  Server,
} from 'lucide-react'
import { selectCurrentUserId } from '../store/authSlice'
import {
  selectIncidentById,
  updateIncidentStatus,
  resolveIncident,
  reopenIncident,
} from '../store/incidentsSlice'
import { selectMonitors } from '../store/monitorsSlice'
import {
  formatTimestamp,
  resolveIncidentMonitor,
} from '../data/monitoringData'
import IncidentStatusBadge from '../components/incidents/IncidentStatusBadge'
import IncidentSeverityBadge from '../components/incidents/IncidentSeverityBadge'
import IncidentTimeline from '../components/incidents/IncidentTimeline'
import IncidentActions from '../components/incidents/IncidentActions'

function IncidentDetails() {
  const { incidentId } = useParams()
  const dispatch = useDispatch()
  const currentUserId = useSelector(selectCurrentUserId)
  const selectIncident = useMemo(
    () => selectIncidentById(incidentId),
    [incidentId]
  )
  const incident = useSelector(selectIncident)
  const monitors = useSelector(selectMonitors)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3200)
    return () => clearTimeout(timer)
  }, [toast])

  if (!incident) {
    return (
      <div className="space-y-6">
        <Link
          to="/incidents"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to Incidents</span>
        </Link>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-xl bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)] flex items-center justify-center mb-4">
            <AlertTriangle size={22} />
          </div>
          <h2 className="text-base font-semibold text-[var(--text)]">
            Incident not found
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-md">
            We could not find an incident matching{' '}
            <span className="font-mono-num text-[var(--text)]">{incidentId}</span>.
          </p>
          <Link
            to="/incidents"
            className="mt-5 inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-sm font-medium transition-colors"
          >
            <ArrowLeft size={15} />
            <span>View all incidents</span>
          </Link>
        </div>
      </div>
    )
  }

  const monitor = resolveIncidentMonitor(incident, monitors)

  const handleInvestigate = (id) => {
    if (!currentUserId) return
    dispatch(
      updateIncidentStatus({ id, ownerId: currentUserId, status: 'investigating' })
    )
    setToast({ message: `Marked ${id} as investigating.`, id: Date.now() })
  }

  const handleResolve = (id, resolution) => {
    if (!currentUserId) return
    dispatch(resolveIncident({ id, ownerId: currentUserId, resolution }))
    setToast({ message: `Resolved ${id}.`, id: Date.now() })
  }

  const handleReopen = (id, note) => {
    if (!currentUserId) return
    dispatch(reopenIncident({ id, ownerId: currentUserId, note }))
    setToast({ message: `Reopened ${id}.`, id: Date.now() })
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Back navigation */}
      <Link
        to="/incidents"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors"
      >
        <ArrowLeft size={16} />
        <span>Back to Incidents</span>
      </Link>

      {/* Header Overview Card */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono-num font-medium text-[var(--text-muted)]">
                {incident.id}
              </span>
              <IncidentSeverityBadge severity={incident.severity} />
              <IncidentStatusBadge status={incident.status} />
            </div>

            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text)]">
              {incident.title}
            </h2>

            {incident.description && (
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed max-w-3xl">
                {incident.description}
              </p>
            )}
          </div>

          <div className="shrink-0">
            <IncidentActions
              incident={incident}
              onInvestigate={handleInvestigate}
              onResolve={handleResolve}
              onReopen={handleReopen}
            />
          </div>
        </div>

        {/* Meta strip */}
        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[var(--border)]">
          <div className="flex items-start gap-2.5">
            <Server size={16} className="text-[var(--text-muted)] mt-0.5 shrink-0" />
            <div className="min-w-0">
              <dt className="text-xs text-[var(--text-muted)]">Affected Monitor</dt>
              <dd className="mt-0.5 text-sm font-medium text-[var(--text)] flex flex-wrap items-center gap-1.5">
                <span>{monitor.name}</span>
                {monitor.isDeleted && (
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
                    Monitor deleted
                  </span>
                )}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Clock size={16} className="text-[var(--text-muted)] mt-0.5 shrink-0" />
            <div className="min-w-0">
              <dt className="text-xs text-[var(--text-muted)]">Started At</dt>
              <dd className="mt-0.5 text-sm font-medium text-[var(--text)] font-mono-num">
                {formatTimestamp(incident.startedAt)}
              </dd>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Activity size={16} className="text-[var(--text-muted)] mt-0.5 shrink-0" />
            <div className="min-w-0">
              <dt className="text-xs text-[var(--text-muted)]">Duration</dt>
              <dd className="mt-0.5 text-sm font-medium text-[var(--text)] font-mono-num">
                {incident.duration}
              </dd>
            </div>
          </div>
        </dl>
      </section>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Timeline */}
        <section className="lg:col-span-7 min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          <div className="mb-5">
            <h3 className="text-sm font-semibold text-[var(--text)]">
              Incident Timeline
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Chronological events recorded during this incident
            </p>
          </div>
          <IncidentTimeline timeline={incident.timeline} />
        </section>

        {/* Technical Details */}
        <section className="lg:col-span-5 min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-[var(--text)]">
              Technical Details
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Diagnostic context (mock analysis)
            </p>
          </div>

          <dl className="space-y-4">
            <div>
              <dt className="text-xs font-medium text-[var(--text-muted)]">
                Endpoint URL
              </dt>
              <dd className="mt-1">
                {monitor.url ? (
                  <a
                    href={monitor.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-[13px] font-mono-num text-[var(--primary)] hover:underline break-all"
                  >
                    <span>{monitor.url}</span>
                    <ExternalLink size={12} className="shrink-0" />
                  </a>
                ) : (
                  <span className="text-sm text-[var(--text-muted)]">—</span>
                )}
              </dd>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[var(--border)]">
              <div>
                <dt className="text-xs font-medium text-[var(--text-muted)]">
                  HTTP / Failure Status
                </dt>
                <dd className="mt-1 text-[13px] font-medium font-mono-num text-[var(--text)]">
                  {incident.httpStatus || '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-[var(--text-muted)]">
                  Response Time
                </dt>
                <dd className="mt-1 text-[13px] font-medium font-mono-num text-[var(--text)]">
                  {incident.responseTime || '—'}
                </dd>
              </div>
            </div>

            <div className="pt-3 border-t border-[var(--border)]">
              <dt className="text-xs font-medium text-[var(--text-muted)]">
                Root Cause
              </dt>
              <dd className="mt-1.5 text-[13px] text-[var(--text-secondary)] leading-relaxed">
                {incident.rootCause || 'No root cause recorded yet.'}
              </dd>
            </div>

            <div className="pt-3 border-t border-[var(--border)]">
              <dt className="text-xs font-medium text-[var(--text-muted)]">
                Resolution Summary
              </dt>
              <dd className="mt-1.5 text-[13px] text-[var(--text-secondary)] leading-relaxed">
                {incident.resolution
                  ? incident.resolution
                  : incident.status === 'resolved'
                    ? 'Incident resolved.'
                    : 'Not resolved yet.'}
              </dd>
            </div>

            {incident.resolvedAt && (
              <div className="pt-3 border-t border-[var(--border)]">
                <dt className="text-xs font-medium text-[var(--text-muted)]">
                  Resolved At
                </dt>
                <dd className="mt-1 text-[13px] font-mono-num text-[var(--text)]">
                  {formatTimestamp(incident.resolvedAt)}
                </dd>
              </div>
            )}
          </dl>
        </section>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm flex items-center gap-2.5 px-4 py-3 rounded-lg border border-[var(--success)]/35 bg-[var(--surface-elevated)] shadow-xl text-sm font-medium text-[var(--text)]"
        >
          <CheckCircle2 size={17} className="text-[var(--success)] shrink-0" />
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

export default IncidentDetails
