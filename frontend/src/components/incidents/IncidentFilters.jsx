import { Search, X, RotateCcw } from 'lucide-react'

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'open', label: 'Open' },
  { key: 'investigating', label: 'Investigating' },
  { key: 'resolved', label: 'Resolved' },
]

function IncidentFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  severityFilter,
  onSeverityChange,
  counts,
  hasActiveFilters,
  onClearFilters,
}) {
  return (
    <div className="p-4 sm:px-5 border-b border-[var(--border)] space-y-3">
      {/* Row 1: Search + Severity filter + Clear */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div className="relative flex-1 min-w-0 sm:max-w-sm">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by incident title or monitor..."
            aria-label="Search incidents by title or monitor name"
            className="w-full h-9 pl-9 pr-8 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[13px] text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text)]"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 sm:ml-auto">
          <label htmlFor="incident-severity-filter" className="sr-only">
            Filter by severity
          </label>
          <select
            id="incident-severity-filter"
            value={severityFilter}
            onChange={(e) => onSeverityChange(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[13px] text-[var(--text)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30 transition-colors"
          >
            <option value="all">All severities</option>
            <option value="critical">Critical</option>
            <option value="major">Major</option>
            <option value="minor">Minor</option>
          </select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-strong)] transition-colors whitespace-nowrap"
            >
              <RotateCcw size={13} />
              <span>Clear filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Row 2: Status filter tabs */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="tablist"
        aria-label="Filter incidents by status"
      >
        {STATUS_FILTERS.map((filter) => {
          const isActive = statusFilter === filter.key
          return (
            <button
              key={filter.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onStatusChange(filter.key)}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium border transition-colors ${
                isActive
                  ? 'bg-[var(--surface-active)] text-[var(--primary)] border-[var(--primary)]/30'
                  : 'bg-[var(--bg)] text-[var(--text-secondary)] border-[var(--border)] hover:text-[var(--text)] hover:border-[var(--border-strong)]'
              }`}
            >
              <span>{filter.label}</span>
              <span
                className={`font-mono-num text-[11px] ${
                  isActive ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'
                }`}
              >
                {counts[filter.key] ?? 0}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default IncidentFilters
