import { Search, X, RotateCcw } from 'lucide-react'

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'operational', label: 'Operational' },
  { key: 'degraded', label: 'Degraded / Down' },
  { key: 'pending', label: 'Pending' },
  { key: 'paused', label: 'Paused' },
]

function MonitorFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  typeFilter,
  onTypeChange,
  counts,
  hasActiveFilters,
  onClearFilters,
}) {
  return (
    <div className="p-4 sm:px-5 border-b border-[var(--border)] space-y-3">
      {/* Row 1: Search + Type select + Clear button */}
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
            placeholder="Search by monitor name or URL..."
            aria-label="Search monitors by name or URL"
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
          <label htmlFor="monitor-type-filter" className="sr-only">
            Filter by monitor type
          </label>
          <select
            id="monitor-type-filter"
            value={typeFilter}
            onChange={(e) => onTypeChange(e.target.value)}
            className="h-9 px-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-[13px] text-[var(--text)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/30 transition-colors"
          >
            <option value="all">All types</option>
            <option value="Website">Website</option>
            <option value="API">API</option>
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
        aria-label="Filter monitors by status"
      >
        {STATUS_FILTERS.map((filter) => {
          const isActive = statusFilter === filter.key
          const count = counts[filter.key] ?? 0
          if (filter.key === 'pending' && count === 0 && !isActive) {
            return null
          }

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
                {count}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default MonitorFilters
