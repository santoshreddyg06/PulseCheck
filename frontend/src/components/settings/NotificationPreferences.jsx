import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { CheckCircle2, Info, RotateCcw } from 'lucide-react'
import { selectCurrentUserId } from '../../store/authSlice'
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  resetNotificationPreferences,
  saveNotificationPreferences,
  selectNotificationPreferences,
} from '../../store/settingsSlice'

const PREFERENCE_ITEMS = [
  {
    key: 'monitor_down',
    label: 'Monitor Down',
    description: 'Alert when a monitored website or API becomes unreachable.',
  },
  {
    key: 'monitor_recovered',
    label: 'Monitor Recovered',
    description: 'Notify when an offline monitor returns to healthy status.',
  },
  {
    key: 'performance_degradation',
    label: 'Performance Degradation',
    description: 'Warn when response times exceed your configured threshold.',
  },
  {
    key: 'incident_created',
    label: 'Incident Created',
    description: 'Alert when a new outage or critical incident is opened.',
  },
  {
    key: 'incident_resolved',
    label: 'Incident Resolved',
    description: 'Notify when an active incident is marked as resolved.',
  },
  {
    key: 'system_update',
    label: 'System Updates',
    description: 'Receive product changelog and platform maintenance notices.',
  },
]

function NotificationPreferences() {
  const dispatch = useDispatch()
  const currentUserId = useSelector(selectCurrentUserId)
  const savedPreferences = useSelector(selectNotificationPreferences)

  const [draft, setDraft] = useState(savedPreferences)
  const [feedback, setFeedback] = useState('')

  const hasChanges = PREFERENCE_ITEMS.some(
    (item) => draft[item.key] !== savedPreferences[item.key]
  )

  const handleToggle = (key) => {
    setDraft((prev) => ({ ...prev, [key]: !prev[key] }))
    if (feedback) setFeedback('')
  }

  const handleSetAll = (enabled) => {
    const next = {}
    for (const item of PREFERENCE_ITEMS) {
      next[item.key] = enabled
    }
    setDraft(next)
    if (feedback) setFeedback('')
  }

  const handleSave = () => {
    if (!currentUserId) return
    dispatch(
      saveNotificationPreferences({ ownerId: currentUserId, preferences: draft })
    )
    setFeedback('Notification preferences saved.')
  }

  const handleReset = () => {
    if (!currentUserId) return
    dispatch(resetNotificationPreferences({ ownerId: currentUserId }))
    setDraft({ ...DEFAULT_NOTIFICATION_PREFERENCES })
    setFeedback('Preferences reset to defaults.')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[var(--text)]">
            Notification Preferences
          </h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Control which alert categories you want to receive for this account.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleSetAll(true)}
            className="h-8 px-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
          >
            Enable all
          </button>
          <button
            type="button"
            onClick={() => handleSetAll(false)}
            className="h-8 px-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
          >
            Disable all
          </button>
        </div>
      </div>

      <div className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
        {PREFERENCE_ITEMS.map((item) => {
          const checked = Boolean(draft[item.key])
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 px-4 py-3.5"
            >
              <div className="min-w-0">
                <label
                  htmlFor={`pref-${item.key}`}
                  className="text-sm font-medium text-[var(--text)] cursor-pointer"
                >
                  {item.label}
                </label>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {item.description}
                </p>
              </div>

              <button
                id={`pref-${item.key}`}
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => handleToggle(item.key)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                  checked ? 'bg-[var(--primary)]' : 'bg-[var(--border-strong)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                    checked ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          )
        })}
      </div>

      <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border)] text-xs text-[var(--text-secondary)]">
        <Info size={14} className="shrink-0 mt-0.5 text-[var(--text-muted)]" />
        <span>
          These preferences are saved per account in localStorage and do not delete existing notifications. Live delivery filtering will connect to the backend later.
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          disabled={!hasChanges}
          className="h-9 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-[var(--primary-foreground)] text-sm font-medium transition-colors shadow-sm"
        >
          Save preferences
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
        >
          <RotateCcw size={14} />
          <span>Reset to defaults</span>
        </button>

        {feedback && (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--success)]"
          >
            <CheckCircle2 size={14} />
            {feedback}
          </span>
        )}
      </div>
    </div>
  )
}

export default NotificationPreferences
