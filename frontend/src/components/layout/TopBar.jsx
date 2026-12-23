import { Link, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Menu, Bell } from 'lucide-react'
import ThemeToggle from '../common/ThemeToggle'
import { navigationGroups } from './navigation'
import { getSystemHealth } from '../../data/monitoringData'
import { selectMonitors } from '../../store/monitorsSlice'

const routeMeta = navigationGroups.flatMap((group) =>
  group.items.map((item) => ({
    path: item.path,
    title: item.name,
    section: group.title,
  }))
)

const statusBadgeStyles = {
  operational: {
    pill: 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)]',
    dot: 'bg-[var(--success)]',
    ping: 'bg-[var(--success)]',
  },
  degraded: {
    pill: 'border-[var(--warning)]/35 bg-[var(--warning-soft)] text-[var(--warning)] hover:border-[var(--warning)]/60',
    dot: 'bg-[var(--warning)]',
    ping: 'bg-[var(--warning)]',
  },
  down: {
    pill: 'border-[var(--danger)]/35 bg-[var(--danger-soft)] text-[var(--danger)] hover:border-[var(--danger)]/60',
    dot: 'bg-[var(--danger)]',
    ping: 'bg-[var(--danger)]',
  },
}

function TopBar({ onOpenMobileMenu }) {
  const { pathname } = useLocation()
  const current =
    routeMeta.find((item) => pathname.startsWith(item.path)) || routeMeta[0]

  const monitors = useSelector(selectMonitors)
  const health = getSystemHealth(monitors)
  const badgeStyle = statusBadgeStyles[health.status]
  const hasAttention = health.status !== 'operational'

  return (
    <header className="sticky top-0 z-20 h-14 shrink-0 border-b border-[var(--border)] bg-[var(--header-bg)] backdrop-blur-md">
      <div className="h-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Left: mobile menu + breadcrumb title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu size={18} />
          </button>

          <div className="flex items-center gap-2 text-[13.5px] min-w-0">
            <span className="hidden sm:inline text-[var(--text-muted)]">
              {current.section}
            </span>
            <span className="hidden sm:inline text-[var(--text-muted)]/60">/</span>
            <h1 className="font-semibold text-[var(--text)] truncate tracking-tight">
              {current.title}
            </h1>
          </div>
        </div>

        {/* Right: live system status + controls */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to={hasAttention ? '/incidents' : '/monitors'}
            title={
              hasAttention
                ? `${health.label} — view incidents`
                : 'View all monitors'
            }
            className={`inline-flex items-center gap-2 h-8 px-2.5 sm:px-3 rounded-full border text-xs font-medium whitespace-nowrap transition-colors ${badgeStyle.pill}`}
          >
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span
                className={`absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping ${badgeStyle.ping}`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${badgeStyle.dot}`}
              />
            </span>
            <span className="hidden sm:inline">{health.label}</span>
            <span className="sm:hidden">{health.shortLabel}</span>
          </Link>

          <Link
            to="/notifications"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)] transition-colors"
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell size={16} strokeWidth={1.9} />
            {health.openIncidentsCount > 0 && (
              <span
                className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-[var(--warning)]"
                aria-hidden="true"
              />
            )}
          </Link>

          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

export default TopBar
