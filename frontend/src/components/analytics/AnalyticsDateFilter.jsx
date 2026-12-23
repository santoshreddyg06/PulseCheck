import { ANALYTICS_DATE_RANGES } from '../../data/analyticsData'

function AnalyticsDateFilter({ value, onChange }) {
  return (
    <div
      className="inline-flex items-center p-1 rounded-lg border border-[var(--border)] bg-[var(--surface)]"
      role="tablist"
      aria-label="Analytics date range"
    >
      {ANALYTICS_DATE_RANGES.map((option) => {
        const isActive = value === option.key
        return (
          <button
            key={option.key}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.key)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              isActive
                ? 'bg-[var(--surface-active)] text-[var(--primary)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            <span className="hidden sm:inline">{option.label}</span>
            <span className="sm:hidden">{option.shortLabel}</span>
          </button>
        )
      })}
    </div>
  )
}

export default AnalyticsDateFilter
