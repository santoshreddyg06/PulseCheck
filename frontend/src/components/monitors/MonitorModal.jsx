import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import {
  CHECK_INTERVAL_OPTIONS,
  HTTP_METHOD_OPTIONS,
} from '../../data/monitoringData'

function validateUrl(value) {
  try {
    const parsed = new URL(value.trim())
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function MonitorModal({ monitor, onClose, onSave }) {
  const isEditing = Boolean(monitor)
  const [name, setName] = useState(monitor?.name || '')
  const [url, setUrl] = useState(monitor?.url || '')
  const [method, setMethod] = useState(monitor?.method || 'GET')
  const [interval, setInterval] = useState(monitor?.interval || 5)
  const [errors, setErrors] = useState({})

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

    const nextErrors = {}
    if (!name.trim()) {
      nextErrors.name = 'Please enter a monitor name.'
    }
    if (!url.trim()) {
      nextErrors.url = 'Please enter an endpoint URL.'
    } else if (!validateUrl(url)) {
      nextErrors.url = 'Enter a valid http:// or https:// URL.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSave({
      id: monitor?.id,
      name: name.trim(),
      url: url.trim(),
      method,
      interval: Number(interval),
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="monitor-modal-title"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative w-full max-w-md rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[var(--border)]">
          <div>
            <h3
              id="monitor-modal-title"
              className="text-base font-semibold text-[var(--text)]"
            >
              {isEditing ? 'Edit Monitor' : 'Add Monitor'}
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              {isEditing
                ? 'Update endpoint details and check frequency.'
                : 'Register a website or REST API to monitor continuously.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors shrink-0"
          >
            <X size={17} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4" noValidate>
          <div>
            <label
              htmlFor="monitor-name"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              Monitor Name
            </label>
            <input
              id="monitor-name"
              type="text"
              autoFocus
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }))
              }}
              placeholder="e.g. API Server"
              className={`w-full h-10 px-3 rounded-lg border bg-[var(--bg)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 transition-colors ${
                errors.name
                  ? 'border-[var(--danger)]'
                  : 'border-[var(--border)] focus:border-[var(--primary)]'
              }`}
            />
            {errors.name && (
              <p className="mt-1.5 text-xs text-[var(--danger)]">{errors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="monitor-url"
              className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
            >
              Endpoint URL
            </label>
            <input
              id="monitor-url"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value)
                if (errors.url) setErrors((prev) => ({ ...prev, url: undefined }))
              }}
              placeholder="https://api.example.com/health"
              className={`w-full h-10 px-3 rounded-lg border bg-[var(--bg)] text-sm font-mono-num text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/40 transition-colors ${
                errors.url
                  ? 'border-[var(--danger)]'
                  : 'border-[var(--border)] focus:border-[var(--primary)]'
              }`}
            />
            {errors.url && (
              <p className="mt-1.5 text-xs text-[var(--danger)]">{errors.url}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="monitor-method"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
              >
                HTTP Method
              </label>
              <select
                id="monitor-method"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/40 transition-colors"
              >
                {HTTP_METHOD_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="monitor-interval"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
              >
                Check Interval
              </label>
              <select
                id="monitor-interval"
                value={interval}
                onChange={(e) => setInterval(Number(e.target.value))}
                className="w-full h-10 px-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/40 transition-colors"
              >
                {CHECK_INTERVAL_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Footer actions */}
          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-4 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-9 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-sm font-medium transition-colors shadow-sm"
            >
              {isEditing ? 'Save Changes' : 'Create Monitor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default MonitorModal
