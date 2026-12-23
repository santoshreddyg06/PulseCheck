import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  X,
} from 'lucide-react'
import BrandLogo from '../common/BrandLogo'
import { navigationGroups } from './navigation'
import { logout, selectCurrentUser } from '../../store/authSlice'

function CollapsedTooltip({ label }) {
  return (
    <span
      className="pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1.5 rounded-md text-xs font-medium leading-none whitespace-nowrap bg-[var(--surface-elevated)] text-[var(--text)] border border-[var(--border-strong)] shadow-md opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 transition-all duration-150 delay-75 z-50"
      role="tooltip"
    >
      <span
        className="absolute right-full top-1/2 -translate-y-1/2 border-4 border-transparent border-r-[var(--border-strong)]"
        aria-hidden="true"
      />
      <span
        className="absolute right-full top-1/2 -translate-y-1/2 mr-[-1px] border-[3px] border-transparent border-r-[var(--surface-elevated)]"
        aria-hidden="true"
      />
      {label}
    </span>
  )
}

function Sidebar({ mobileOpen, onCloseMobile }) {
  const [collapsed, setCollapsed] = useState(false)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector(selectCurrentUser)

  const displayName = user?.displayName || user?.name || 'Workspace Admin'
  const displayRole = user?.role || 'Administrator'
  const displayInitials = user?.initials || 'PC'

  const handleLogout = () => {
    if (onCloseMobile) onCloseMobile()
    dispatch(logout())
    navigate('/login', { replace: true })
  }

  const renderSidebarContent = (isMobile = false) => {
    const isCompact = !isMobile && collapsed

    return (
      <div className="flex flex-col h-full">
        {/* Brand header — matches TopBar height (h-14) for crisp horizontal alignment */}
        <div
          className={`h-14 flex items-center shrink-0 border-b border-[var(--border)] ${
            isCompact ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <NavLink
            to="/dashboard"
            onClick={isMobile ? onCloseMobile : undefined}
            aria-label="PulseCheck Dashboard"
            className="relative group flex items-center gap-2.5 min-w-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-lg"
          >
            <BrandLogo size={32} />
            {!isCompact && (
              <span className="text-[15px] font-semibold tracking-tight text-[var(--text)] truncate">
                PulseCheck
              </span>
            )}
            {isCompact && <CollapsedTooltip label="PulseCheck" />}
          </NavLink>

          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition-colors"
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* Navigation links */}
        <nav
          className={`flex-1 py-4 space-y-5 ${
            isCompact
              ? 'px-2.5 overflow-visible'
              : 'px-3 overflow-y-auto'
          }`}
          aria-label="Main navigation"
        >
          {navigationGroups.map((group, groupIndex) => (
            <div key={group.title}>
              {!isCompact ? (
                <p className="px-2.5 mb-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  {group.title}
                </p>
              ) : (
                groupIndex > 0 && (
                  <div className="mx-2 mb-3 border-t border-[var(--border)]" />
                )
              )}

              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={isMobile ? onCloseMobile : undefined}
                      aria-label={isCompact ? item.name : undefined}
                      className={({ isActive }) =>
                        `group relative flex items-center rounded-lg text-[13.5px] transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                          isCompact
                            ? 'justify-center h-10 w-10 mx-auto'
                            : 'gap-2.5 px-2.5 h-9'
                        } ${
                          isActive
                            ? 'bg-[var(--surface-active)] text-[var(--primary)] font-medium'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] font-normal'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive && !isCompact && (
                            <span
                              className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-r-full bg-[var(--primary)]"
                              aria-hidden="true"
                            />
                          )}
                          <Icon
                            size={17}
                            strokeWidth={isActive ? 2.1 : 1.75}
                            className="shrink-0"
                          />
                          {!isCompact && (
                            <span className="truncate">{item.name}</span>
                          )}

                          {isCompact && <CollapsedTooltip label={item.name} />}
                        </>
                      )}
                    </NavLink>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom account section */}
        <div
          className={`shrink-0 border-t border-[var(--border)] space-y-1.5 ${
            isCompact ? 'p-2.5 overflow-visible' : 'p-3'
          }`}
        >
          <div
            tabIndex={isCompact ? 0 : undefined}
            aria-label={isCompact ? `${displayName} — ${displayRole}` : undefined}
            className={`group relative flex items-center rounded-lg transition-colors hover:bg-[var(--surface-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
              isCompact ? 'justify-center p-1.5' : 'gap-2.5 px-2.5 py-2'
            }`}
          >
            <div className="relative w-8 h-8 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary)]/20 flex items-center justify-center text-xs font-semibold shrink-0">
              {displayInitials}
              <span
                className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--success)] border-2 border-[var(--sidebar-bg)]"
                aria-hidden="true"
              />
            </div>

            {!isCompact && (
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium text-[var(--text)] truncate leading-tight">
                  {displayName}
                </p>
                <p className="text-[11.5px] text-[var(--text-muted)] truncate leading-tight mt-0.5">
                  {displayRole}
                </p>
              </div>
            )}

            {isCompact && <CollapsedTooltip label={displayName} />}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            aria-label="Sign out"
            className={`group relative w-full flex items-center rounded-lg text-[13px] font-medium text-[var(--text-secondary)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--danger)] ${
              isCompact ? 'justify-center h-9 w-9 mx-auto' : 'gap-2.5 px-2.5 h-9'
            }`}
          >
            <LogOut size={16} strokeWidth={1.85} className="shrink-0" />
            {!isCompact && <span>Sign out</span>}
            {isCompact && <CollapsedTooltip label="Sign out" />}
          </button>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={`hidden lg:flex flex-col sticky top-0 h-screen shrink-0 bg-[var(--sidebar-bg)] border-r border-[var(--border)] transition-[width] duration-200 ease-out z-30 ${
          collapsed ? 'w-[68px]' : 'w-[248px]'
        }`}
      >
        {renderSidebarContent(false)}

        {/* Edge-mounted collapse toggle */}
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="hidden lg:flex items-center justify-center w-6 h-6 rounded-full bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)] hover:border-[var(--border-strong)] shadow-sm absolute top-[16px] -right-3 z-40 transition-colors"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight size={13} strokeWidth={2.2} />
          ) : (
            <ChevronLeft size={13} strokeWidth={2.2} />
          )}
        </button>
      </aside>

      {/* Mobile slide-over drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden transition-opacity duration-200 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
          onClick={onCloseMobile}
        />
        <aside
          className={`relative h-full w-[264px] max-w-[82vw] bg-[var(--sidebar-bg)] border-r border-[var(--border)] shadow-2xl transition-transform duration-200 ease-out ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {renderSidebarContent(true)}
        </aside>
      </div>
    </>
  )
}

export default Sidebar
