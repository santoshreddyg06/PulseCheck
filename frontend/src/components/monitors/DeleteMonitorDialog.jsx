import { useEffect } from 'react'
import { AlertTriangle, X } from 'lucide-react'

function DeleteMonitorDialog({ monitor, onClose, onConfirm }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-monitor-title"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative w-full max-w-sm rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="w-10 h-10 rounded-lg bg-[var(--danger-soft)] text-[var(--danger)] flex items-center justify-center shrink-0">
            <AlertTriangle size={19} />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close confirmation dialog"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <h3
          id="delete-monitor-title"
          className="mt-4 text-base font-semibold text-[var(--text)]"
        >
          Delete monitor?
        </h3>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
          This will permanently remove{' '}
          <span className="font-medium text-[var(--text)]">{monitor.name}</span>{' '}
          from your monitoring list.
        </p>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onConfirm(monitor.id)}
            className="h-9 px-4 rounded-lg bg-[var(--danger)] hover:opacity-90 text-white text-sm font-medium transition-opacity"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteMonitorDialog
