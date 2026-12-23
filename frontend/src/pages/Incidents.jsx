import { useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import {
  selectIncidents,
  selectIncidentStats,
} from '../store/incidentsSlice'
import { selectMonitors } from '../store/monitorsSlice'
import { resolveIncidentMonitor } from '../data/monitoringData'
import IncidentSummaryCards from '../components/incidents/IncidentSummaryCards'
import IncidentFilters from '../components/incidents/IncidentFilters'
import IncidentTable from '../components/incidents/IncidentTable'

function Incidents() {
  const incidents = useSelector(selectIncidents)
  const stats = useSelector(selectIncidentStats)
  const monitors = useSelector(selectMonitors)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [severityFilter, setSeverityFilter] = useState('all')

  const counts = useMemo(
    () => ({
      all: stats.total,
      open: stats.open,
      investigating: stats.investigating,
      resolved: stats.resolved,
    }),
    [stats]
  )

  const filteredIncidents = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const statusRank = { open: 0, investigating: 1, resolved: 2 }
    const severityRank = { critical: 0, major: 1, minor: 2 }

    return [...incidents]
      .filter((incident) => {
        if (statusFilter !== 'all' && incident.status !== statusFilter) {
          return false
        }
        if (severityFilter !== 'all' && incident.severity !== severityFilter) {
          return false
        }
        if (!query) return true

        const monitor = resolveIncidentMonitor(incident, monitors)
        return (
          incident.title.toLowerCase().includes(query) ||
          incident.id.toLowerCase().includes(query) ||
          monitor.name.toLowerCase().includes(query) ||
          monitor.url.toLowerCase().includes(query)
        )
      })
      .sort((a, b) => {
        const rankDiff = (statusRank[a.status] ?? 3) - (statusRank[b.status] ?? 3)
        if (rankDiff !== 0) return rankDiff
        const sevDiff =
          (severityRank[a.severity] ?? 3) - (severityRank[b.severity] ?? 3)
        if (sevDiff !== 0) return sevDiff
        return new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
      })
  }, [incidents, monitors, searchQuery, statusFilter, severityFilter])

  const hasActiveFilters =
    searchQuery.trim().length > 0 ||
    statusFilter !== 'all' ||
    severityFilter !== 'all'

  const handleClearFilters = () => {
    setSearchQuery('')
    setStatusFilter('all')
    setSeverityFilter('all')
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Page Header */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text)]">
            Incidents
          </h2>
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
            Mock data · saved locally
          </span>
        </div>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Monitor, investigate, and resolve service incidents across your infrastructure.
        </p>
      </div>

      {/* Summary Cards */}
      <IncidentSummaryCards stats={stats} />

      {/* Filters & Table */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        <IncidentFilters
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
          severityFilter={severityFilter}
          onSeverityChange={setSeverityFilter}
          counts={counts}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
        />

        <IncidentTable
          incidents={filteredIncidents}
          monitors={monitors}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
        />
      </section>
    </div>
  )
}

export default Incidents
