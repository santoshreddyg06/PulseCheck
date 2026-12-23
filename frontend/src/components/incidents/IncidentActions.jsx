import { useEffect, useState } from 'react'
import { SearchCheck, CheckCircle2, RotateCcw, X } from 'lucide-react'

function ConfirmActionModal({
  mode,
  incidentTitle,
  onClose,
  onConfirm,
}) {
  const isResolve = mode === 'resolve'
  const [note, setNote] = useState('')

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleSubmit = (event) => {
    event.preventDefault()
    onConfirm(note)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="incident-confirm-title"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-md rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl p-5 space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
              isResolve
                ? 'bg-[var(--success-soft)] text-[var(--success)]'
                : 'bg-[var(--warning-soft)] text-[var(--warning)]'
            }`}
          >
            {isResolve ? <CheckCircle2 size={19} /> : <RotateCcw size={19} />}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div>
          <h3
            id="incident-confirm-title"
            className="text-base font-semibold text-[var(--text)]"
          >
            {isResolve ? 'Resolve this incident?' : 'Reopen this incident?'}
          </h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {isResolve ? (
              <>
                Mark <span className="font-medium text-[var(--text)]">{incidentTitle}</span> as resolved and record it in the timeline.
              </>
            ) : (
              <>
                Reopen <span className="font-medium text-[var(--text)]">{incidentTitle}</span> and move it back to open status.
              </>
            )}
          </p>
        </div>

        <div>
          <label
            htmlFor="incident-action-note"
            className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
          >
            {isResolve ? 'Resolution summary (optional)' : 'Reason for reopening (optional)'}
          </label>
          <textarea
            id="incident-action-note"
            rows={3}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={
              isResolve
                ? 'e.g. Scaled upstream workers and confirmed healthy responses.'
                : 'e.g. Latency spiked again after deployment.'
            }
            className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/35 transition-colors resize-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[var(--border)]">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className={`h-9 px-4 rounded-lg text-sm font-medium transition-opacity hover:opacity-90 ${
              isResolve ? 'bg-[var(--success)] text-white' : 'bg-[var(--warning)] text-slate-950'
            }`}
          >
            {isResolve ? 'Resolve Incident' : 'Reopen Incident'}
          </button>
        </div>
      </form>
    </div>
  )
}

function IncidentActions({
  incident,
  onInvestigate,
  onResolve,
  onReopen,
}) {
  const [confirmMode, setConfirmMode] = useState(null)
  const isResolved = incident.status === 'resolved'
  const isInvestigating = incident.status === 'investigating'

  const handleConfirm = (note) => {
    if (confirmMode === 'resolve') {
      onResolve(incident.id, note)
    } else if (confirmMode === 'reopen') {
      onReopen(incident.id, note)
    }
    setConfirmMode(null)
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        {!isResolved && !isInvestigating && (
          <button
            type="button"
            onClick={() => onInvestigate(incident.id)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[var(--primary)]/35 bg-[var(--primary-soft)] text-[var(--primary)] text-xs sm:text-sm font-medium hover:border-[var(--primary)]/60 transition-colors"
          >
            <SearchCheck size={15} />
            <span>Mark as Investigating</span>
          </button>
        )}

        {!isResolved ? (
          <button
            type="button"
            onClick={() => setConfirmMode('resolve')}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[var(--success)] hover:opacity-90 text-white text-xs sm:text-sm font-medium transition-opacity"
          >
            <CheckCircle2 size={15} />
            <span>Resolve Incident</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmMode('reopen')}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[var(--warning)]/35 bg-[var(--warning-soft)] text-[var(--warning)] text-xs sm:text-sm font-medium hover:border-[var(--warning)]/60 transition-colors"
          >
            <RotateCcw size={15} />
            <span>Reopen Incident</span>
          </button>
        )}
      </div>

      {confirmMode && (
        <ConfirmActionModal
          key={confirmMode}
          mode={confirmMode}
          incidentTitle={incident.title}
          onClose={() => setConfirmMode(null)}
          onConfirm={handleConfirm}
        />
      )}
    </>
  )
}

export default IncidentActions
