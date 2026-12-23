import {
  Activity,
  Clock,
  CheckCheck,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
} from 'lucide-react'

const toneStyles = {
  success: 'bg-[var(--success-soft)] text-[var(--success)]',
  primary: 'bg-[var(--primary-soft)] text-[var(--primary)]',
  warning: 'bg-[var(--warning-soft)] text-[var(--warning)]',
  neutral: 'bg-[var(--surface-elevated)] text-[var(--text-secondary)]',
}

function DeltaPill({ label, isGood, suffix }) {
  if (!label) return null

  const colorClass =
    isGood === true
      ? 'text-[var(--success)]'
      : isGood === false
        ? 'text-[var(--warning)]'
        : 'text-[var(--text-muted)]'

  const Icon = isGood === false ? TrendingDown : TrendingUp

  return (
    <p className="mt-1.5 flex items-center gap-1 text-xs">
      <span className={`inline-flex items-center gap-0.5 font-medium font-mono-num ${colorClass}`}>
        <Icon size={12} />
        {label}
      </span>
      {suffix && <span className="text-[var(--text-muted)]">{suffix}</span>}
    </p>
  )
}

function AnalyticsSummaryCards({
  uptimeMetrics,
  latencyMetrics,
  checkMetrics,
  incidentStats,
  comparisonLabel,
}) {
  const cards = [
    {
      label: 'Overall Uptime',
      value: uptimeMetrics.formattedAverage,
      icon: Activity,
      tone: 'success',
      delta: uptimeMetrics.formattedDelta,
      isGood: uptimeMetrics.isImproved,
      suffix: comparisonLabel,
    },
    {
      label: 'Average Response Time',
      value: latencyMetrics.formattedAvg,
      icon: Clock,
      tone: 'primary',
      delta: latencyMetrics.formattedDelta,
      isGood: latencyMetrics.isImproved,
      suffix: comparisonLabel,
    },
    {
      label: 'Total Checks',
      value: checkMetrics.formattedTotal,
      icon: CheckCheck,
      tone: 'neutral',
      delta: checkMetrics.formattedDelta,
      isGood: checkMetrics.isPositive,
      suffix: comparisonLabel,
    },
    {
      label: 'Total Incidents',
      value: String(incidentStats.total),
      icon: AlertTriangle,
      tone: incidentStats.active > 0 ? 'warning' : 'success',
      customNote:
        incidentStats.active > 0
          ? `${incidentStats.active} active · ${incidentStats.resolved} resolved`
          : `All ${incidentStats.resolved} resolved`,
      customNoteClass:
        incidentStats.active > 0
          ? 'text-[var(--warning)]'
          : 'text-[var(--success)]',
    },
  ]

  return (
    <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.label}
            className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5 hover:border-[var(--border-strong)] transition-colors"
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

            {card.customNote ? (
              <p className={`mt-1.5 text-xs ${card.customNoteClass}`}>
                {card.customNote}
              </p>
            ) : (
              <DeltaPill
                label={card.delta}
                isGood={card.isGood}
                suffix={card.suffix}
              />
            )}
          </div>
        )
      })}
    </section>
  )
}

export default AnalyticsSummaryCards
