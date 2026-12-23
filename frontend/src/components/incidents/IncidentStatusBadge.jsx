const STATUS_CONFIG = {
  open: {
    label: 'Open',
    badge: 'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger)]/30',
    dot: 'bg-[var(--danger)]',
  },
  investigating: {
    label: 'Investigating',
    badge: 'bg-[var(--primary-soft)] text-[var(--primary)] border-[var(--primary)]/30',
    dot: 'bg-[var(--primary)]',
  },
  resolved: {
    label: 'Resolved',
    badge: 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success)]/25',
    dot: 'bg-[var(--success)]',
  },
}

function IncidentStatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG.open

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

export default IncidentStatusBadge
