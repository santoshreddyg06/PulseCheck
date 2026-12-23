import { useEffect, useState } from 'react'
import { X, Info } from 'lucide-react'
import {
  CHECK_INTERVAL_OPTIONS,
  HTTP_METHOD_OPTIONS,
  MONITOR_TYPE_OPTIONS,
} from '../../data/monitoringData'

function normalizeComparableUrl(value) {
  try {
    const parsed = new URL(value.trim())
    const cleanPath = parsed.pathname.replace(/\/+$/, '')
    return `${parsed.protocol}//${parsed.host}${cleanPath}${parsed.search}`.toLowerCase()
  } catch {
    return value.trim().toLowerCase()
  }
}

function validateUrl(value) {
  try {
    const parsed = new URL(value.trim())
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

function MonitorModal({ monitor, existingMonitors = [], onClose, onSave }) {
  const isEditing = Boolean(monitor)
  const [name, setName] = useState(monitor?.name || '')
  const [url, setUrl] = useState(monitor?.url || '')
  const [type, setType] = useState(monitor?.type || 'API')
  const [method, setMethod] = useState(monitor?.method || 'GET')
  const [interval, setInterval] = useState(monitor?.interval ?? 5)
  const [timeout, setTimeoutValue] = useState(monitor?.timeout ?? 10)
  const [expectedStatus, setExpectedStatus] = useState(monitor?.expectedStatus ?? 200)
  const [threshold, setThreshold] = useState(monitor?.threshold ?? 500)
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

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const nextErrors = {}
    const parsedTimeout = Number(timeout)
    const parsedStatus = Number(expectedStatus)
    const parsedThreshold = Number(threshold)

    if (!name.trim()) {
      nextErrors.name = 'Monitor name is required.'
    }

    if (!url.trim()) {
      nextErrors.url = 'Endpoint URL is required.'
    } else if (!validateUrl(url)) {
      nextErrors.url = 'Enter a valid http:// or https:// URL.'
    } else {
      const normalized = normalizeComparableUrl(url)
      const duplicate = existingMonitors.some(
        (item) =>
          item.id !== monitor?.id &&
          normalizeComparableUrl(item.url) === normalized
      )
      if (duplicate) {
        nextErrors.url = 'A monitor for this URL already exists in your workspace.'
      }
    }

    if (!Number.isFinite(parsedTimeout) || parsedTimeout < 1 || parsedTimeout > 120) {
      nextErrors.timeout = 'Timeout must be between 1 and 120 seconds.'
    }

    if (!Number.isInteger(parsedStatus) || parsedStatus < 100 || parsedStatus > 599) {
      nextErrors.expectedStatus = 'Use an HTTP status code from 100 to 599.'
    }

    if (!Number.isFinite(parsedThreshold) || parsedThreshold < 50 || parsedThreshold > 30000) {
      nextErrors.threshold = 'Threshold must be between 50 and 30,000 ms.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    onSave({
      id: monitor?.id,
      name: name.trim(),
      url: url.trim(),
      type,
      method,
      interval: Number(interval),
      timeout: Math.round(parsedTimeout),
      expectedStatus: parsedStatus,
      threshold: Math.round(parsedThreshold),
    })
  }

  const inputBaseClass =
    'w-full h-10 px-3 rounded-lg border bg-[var(--bg)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/35 transition-colors'

  const getBorderClass = (field) =>
    errors[field]
      ? 'border-[var(--danger)] focus:border-[var(--danger)]'
      : 'border-[var(--border)] focus:border-[var(--primary)]'

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="monitor-modal-title"
    >
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative w-full max-w-lg my-auto rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl overflow-hidden">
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
                ? 'Update endpoint configuration and performance thresholds.'
                : 'Register a website or API endpoint in your monitoring workspace.'}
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="monitor-name"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
              >
                Monitor Name <span className="text-[var(--danger)]">*</span>
              </label>
              <input
                id="monitor-name"
                type="text"
                autoFocus
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  clearError('name')
                }}
                placeholder="e.g. Billing API"
                aria-invalid={Boolean(errors.name)}
                className={`${inputBaseClass} ${getBorderClass('name')}`}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-[var(--danger)]">{errors.name}</p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="monitor-url"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
              >
                Endpoint URL <span className="text-[var(--danger)]">*</span>
              </label>
              <input
                id="monitor-url"
                type="url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value)
                  clearError('url')
                }}
                placeholder="https://api.example.com/health"
                aria-invalid={Boolean(errors.url)}
                className={`${inputBaseClass} font-mono-num ${getBorderClass('url')}`}
              />
              {errors.url && (
                <p className="mt-1 text-xs text-[var(--danger)]">{errors.url}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="monitor-type"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
              >
                Monitor Type
              </label>
              <select
                id="monitor-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className={`${inputBaseClass} border-[var(--border)] focus:border-[var(--primary)]`}
              >
                {MONITOR_TYPE_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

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
                className={`${inputBaseClass} border-[var(--border)] focus:border-[var(--primary)]`}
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
                Monitoring Interval
              </label>
              <select
                id="monitor-interval"
                value={interval}
                onChange={(e) => setInterval(Number(e.target.value))}
                className={`${inputBaseClass} border-[var(--border)] focus:border-[var(--primary)]`}
              >
                {CHECK_INTERVAL_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    Every {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="monitor-timeout"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
              >
                Timeout (seconds)
              </label>
              <input
                id="monitor-timeout"
                type="number"
                min={1}
                max={120}
                value={timeout}
                onChange={(e) => {
                  setTimeoutValue(e.target.value)
                  clearError('timeout')
                }}
                aria-invalid={Boolean(errors.timeout)}
                className={`${inputBaseClass} font-mono-num ${getBorderClass('timeout')}`}
              />
              {errors.timeout && (
                <p className="mt-1 text-xs text-[var(--danger)]">{errors.timeout}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="monitor-status-code"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
              >
                Expected Status Code
              </label>
              <input
                id="monitor-status-code"
                type="number"
                min={100}
                max={599}
                value={expectedStatus}
                onChange={(e) => {
                  setExpectedStatus(e.target.value)
                  clearError('expectedStatus')
                }}
                aria-invalid={Boolean(errors.expectedStatus)}
                className={`${inputBaseClass} font-mono-num ${getBorderClass('expectedStatus')}`}
              />
              {errors.expectedStatus && (
                <p className="mt-1 text-xs text-[var(--danger)]">
                  {errors.expectedStatus}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="monitor-threshold"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
              >
                Performance Threshold (ms)
              </label>
              <input
                id="monitor-threshold"
                type="number"
                min={50}
                max={30000}
                step={50}
                value={threshold}
                onChange={(e) => {
                  setThreshold(e.target.value)
                  clearError('threshold')
                }}
                aria-invalid={Boolean(errors.threshold)}
                className={`${inputBaseClass} font-mono-num ${getBorderClass('threshold')}`}
              />
              {errors.threshold && (
                <p className="mt-1 text-xs text-[var(--danger)]">{errors.threshold}</p>
              )}
            </div>
          </div>

          {!isEditing && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] text-xs text-[var(--text-secondary)]">
              <Info size={14} className="shrink-0 mt-0.5 text-[var(--text-muted)]" />
              <span>
                New monitors start as <strong className="font-medium text-[var(--text)]">Pending</strong>. No live health check is sent in mock mode.
              </span>
            </div>
          )}

          {/* Footer actions */}
          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-[var(--border)]">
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
