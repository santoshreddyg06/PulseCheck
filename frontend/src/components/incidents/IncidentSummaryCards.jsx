import { AlertTriangle, Flame, SearchCheck, CheckCircle2 } from 'lucide-react'

const toneStyles = {
  neutral: 'bg-[var(--surface-elevated)] text-[var(--text-secondary)]',
  danger: 'bg-[var(--danger-soft)] text-[var(--danger)]',
  primary: 'bg-[var(--primary-soft)] text-[var(--primary)]',
  success: 'bg-[var(--success-soft)] text-[var(--success)]',
}

function IncidentSummaryCards({ stats }) {
  const cards = [
    {
      label: 'Total Incidents',
      value: stats.total,
      note: `${stats.active} active · ${stats.resolved} resolved`,
      icon: AlertTriangle,
      tone: 'neutral',
      highlight: false,
    },
    {
      label: 'Open Incidents',
      value: stats.open,
      note: stats.open > 0 ? 'Awaiting triage' : 'No open incidents',
      noteClass: stats.open > 0 ? 'text-[var(--danger)]' : 'text-[var(--text-muted)]',
      icon: Flame,
      tone: stats.open > 0 ? 'danger' : 'neutral',
      highlight: stats.open > 0,
    },
    {
      label: 'Investigating',
      value: stats.investigating,
      note: stats.investigating > 0 ? 'Actively reviewed' : 'None in progress',
      icon: SearchCheck,
      tone: stats.investigating > 0 ? 'primary' : 'neutral',
      highlight: false,
    },
    {
      label: 'Resolved',
      value: stats.resolved,
      note: 'Closed incidents',
      icon: CheckCircle2,
      tone: 'success',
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
                ? 'border-[var(--danger)]/35 hover:border-[var(--danger)]/55'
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

export default IncidentSummaryCards
