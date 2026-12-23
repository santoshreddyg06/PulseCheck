import {
  AlertTriangle,
  SearchCheck,
  CheckCircle2,
  RotateCcw,
  Activity,
} from 'lucide-react'
import { formatTimestamp } from '../../data/monitoringData'

const EVENT_CONFIG = {
  detected: {
    icon: AlertTriangle,
    style: 'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger)]/30',
  },
  confirmed: {
    icon: AlertTriangle,
    style: 'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning)]/30',
  },
  investigating: {
    icon: SearchCheck,
    style: 'bg-[var(--primary-soft)] text-[var(--primary)] border-[var(--primary)]/30',
  },
  recovered: {
    icon: Activity,
    style: 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success)]/30',
  },
  resolved: {
    icon: CheckCircle2,
    style: 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success)]/30',
  },
  reopened: {
    icon: RotateCcw,
    style: 'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning)]/30',
  },
}

function IncidentTimeline({ timeline = [] }) {
  if (timeline.length === 0) {
    return (
      <p className="text-sm text-[var(--text-muted)]">
        No timeline events recorded for this incident yet.
      </p>
    )
  }

  return (
    <ol className="relative space-y-5" aria-label="Incident timeline">
      {timeline.map((event, index) => {
        const config = EVENT_CONFIG[event.type] || EVENT_CONFIG.detected
        const Icon = config.icon
        const isLast = index === timeline.length - 1

        return (
          <li key={event.id} className="relative flex gap-3.5">
            {!isLast && (
              <span
                className="absolute left-[15px] top-8 -bottom-5 w-px bg-[var(--border)]"
                aria-hidden="true"
              />
            )}

            <span
              className={`relative z-10 inline-flex items-center justify-center w-8 h-8 rounded-full border shrink-0 ${config.style}`}
            >
              <Icon size={14} strokeWidth={2} />
            </span>

            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <p className="text-sm font-medium text-[var(--text)]">
                  {event.label}
                </p>
                <time
                  dateTime={event.timestamp}
                  className="text-xs text-[var(--text-muted)] font-mono-num"
                >
                  {formatTimestamp(event.timestamp)}
                </time>
              </div>
              {event.detail && (
                <p className="mt-1 text-[13px] text-[var(--text-secondary)] leading-relaxed">
                  {event.detail}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export default IncidentTimeline
