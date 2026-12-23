import { Server, CheckCircle2, AlertTriangle, PauseCircle } from 'lucide-react'
import { calculateMonitorStats } from '../../utils/metrics.js'

const toneStyles = {
  primary: 'bg-[var(--primary-soft)] text-[var(--primary)]',
  success: 'bg-[var(--success-soft)] text-[var(--success)]',
  warning: 'bg-[var(--warning-soft)] text-[var(--warning)]',
  neutral: 'bg-[var(--surface-elevated)] text-[var(--text-muted)]',
}

function MonitorSummaryCards({ monitors }) {
  const stats = calculateMonitorStats(monitors)
  const { total, operational, affected: degradedOrDown, pending, paused, active } = stats

  const cards = [
    {
      label: 'Total Monitors',
      value: total,
      note:
        pending > 0
          ? `${active} active · ${pending} pending`
          : `${active} active checks`,
      icon: Server,
      tone: 'primary',
      highlight: false,
    },
    {
      label: 'Operational',
      value: operational,
      note: operational === active && active > 0 ? 'All active healthy' : 'Running normally',
      icon: CheckCircle2,
      tone: 'success',
      highlight: false,
    },
    {
      label: 'Degraded / Down',
      value: degradedOrDown,
      note: degradedOrDown > 0 ? 'Needs attention' : 'No degraded services',
      noteClass: degradedOrDown > 0 ? 'text-[var(--warning)]' : 'text-[var(--text-muted)]',
      icon: AlertTriangle,
      tone: degradedOrDown > 0 ? 'warning' : 'neutral',
      highlight: degradedOrDown > 0,
    },
    {
      label: 'Paused',
      value: paused,
      note: paused > 0 ? 'Excluded from health counts' : 'None paused',
      icon: PauseCircle,
      tone: 'neutral',
      highlight: false,
    },
  ]

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.label}
            className={`min-w-0 rounded-xl border bg-[var(--surface)] p-4 sm:p-5 transition-colors ${
              card.highlight
                ? 'border-[var(--warning)]/35 hover:border-[var(--warning)]/55'
                : 'border-[var(--border)] hover:border-[var(--border-strong)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-[var(--text-secondary)] truncate">
                {card.label}
              </p>
              <span
                className={`inline-flex items-center justify-center w-8 h-8 rounded-lg shrink-0 ${toneStyles[card.tone]}`}
              >
                <Icon size={16} strokeWidth={1.9} />
              </span>
            </div>

            <p className="mt-2.5 text-2xl font-semibold tracking-tight text-[var(--text)] font-mono-num">
              {card.value}
            </p>
            <p className={`mt-1 text-xs ${card.noteClass || 'text-[var(--text-muted)]'}`}>
              {card.note}
            </p>
          </div>
        )
      })}
    </section>
  )
}

export default MonitorSummaryCards
