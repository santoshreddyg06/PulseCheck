const SEVERITY_CONFIG = {
  critical: {
    label: 'Critical',
    badge: 'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger)]/35',
  },
  major: {
    label: 'Major',
    badge: 'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning)]/35',
  },
  minor: {
    label: 'Minor',
    badge: 'bg-[var(--surface-elevated)] text-[var(--text-secondary)] border-[var(--border-strong)]',
  },
}

function IncidentSeverityBadge({ severity }) {
  const config = SEVERITY_CONFIG[severity] || SEVERITY_CONFIG.minor

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-[0.04em] whitespace-nowrap border ${config.badge}`}
    >
      {config.label}
    </span>
  )
}

export default IncidentSeverityBadge
