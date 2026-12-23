const STATUS_CONFIG = {
  operational: {
    label: 'Operational',
    badge: 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success)]/20',
    dot: 'bg-[var(--success)]',
  },
  degraded: {
    label: 'Degraded',
    badge: 'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning)]/35',
    dot: 'bg-[var(--warning)]',
  },
  down: {
    label: 'Down',
    badge: 'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger)]/35',
    dot: 'bg-[var(--danger)]',
  },
  pending: {
    label: 'Pending',
    badge: 'bg-[var(--primary-soft)] text-[var(--primary)] border-[var(--primary)]/25',
    dot: 'bg-[var(--primary)]',
  },
  paused: {
    label: 'Paused',
    badge: 'bg-[var(--surface-elevated)] text-[var(--text-muted)] border-[var(--border-strong)]',
    dot: 'bg-[var(--text-muted)]',
  },
}

function MonitorStatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.pending

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap border ${config.badge}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full shrink-0 ${config.dot}`}
        aria-hidden="true"
      />
      {config.label}
    </span>
  )
}

export default MonitorStatusBadge
