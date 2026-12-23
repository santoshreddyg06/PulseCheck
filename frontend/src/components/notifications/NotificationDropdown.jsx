import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import {
  markAllNotificationsAsRead,
  markNotificationAsRead,
  selectNotifications,
  selectUnreadNotificationCount,
} from '../../store/notificationsSlice'
import { selectCurrentUserId } from '../../store/authSlice'
import { selectMonitors } from '../../store/monitorsSlice'
import { selectIncidents } from '../../store/incidentsSlice'
import { resolveNotificationTarget } from '../../data/notificationsData'
import NotificationItem from './NotificationItem'

const MAX_DROPDOWN_ITEMS = 5

function NotificationDropdown() {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const buttonRef = useRef(null)
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const currentUserId = useSelector(selectCurrentUserId)
  const notifications = useSelector(selectNotifications)
  const unreadCount = useSelector(selectUnreadNotificationCount)
  const monitors = useSelector(selectMonitors)
  const incidents = useSelector(selectIncidents)

  const recentNotifications = notifications.slice(0, MAX_DROPDOWN_ITEMS)

  useEffect(() => {
    if (!open) return

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const handleMarkRead = (id) => {
    if (!currentUserId) return
    dispatch(markNotificationAsRead({ id, ownerId: currentUserId }))
  }

  const handleMarkAllRead = () => {
    if (!currentUserId || unreadCount === 0) return
    dispatch(markAllNotificationsAsRead({ ownerId: currentUserId }))
  }

  const handleSelect = (notification, target) => {
    if (!notification.read) {
      handleMarkRead(notification.id)
    }
    setOpen(false)
    if (target?.to) {
      navigate(target.to)
    }
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : 'Notifications'
        }
        title="Notifications"
        className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] hover:border-[var(--border-strong)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
      >
        <Bell size={16} strokeWidth={1.9} />
        {unreadCount > 0 && (
          <span
            className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)] text-[10px] font-semibold font-mono-num flex items-center justify-center border-2 border-[var(--bg)]"
            aria-hidden="true"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Recent notifications"
          className="fixed sm:absolute right-3 sm:right-0 top-14 sm:top-full sm:mt-2 w-[calc(100vw-24px)] sm:w-[380px] max-w-[380px] rounded-xl border border-[var(--border-strong)] bg-[var(--surface)] shadow-2xl overflow-hidden z-50"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-[var(--border)] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <h2 className="text-sm font-semibold text-[var(--text)]">
                Notifications
              </h2>
              {unreadCount > 0 && (
                <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10.5px] font-semibold font-mono-num bg-[var(--primary-soft)] text-[var(--primary)]">
                  {unreadCount} new
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary)] hover:underline shrink-0"
              >
                <CheckCheck size={13} />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[360px] overflow-y-auto divide-y divide-[var(--border)]">
            {recentNotifications.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <p className="text-sm font-medium text-[var(--text)]">
                  No notifications yet
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  Alerts for your monitors and incidents will appear here.
                </p>
              </div>
            ) : (
              recentNotifications.map((notification) => {
                const target = resolveNotificationTarget(
                  notification,
                  monitors,
                  incidents
                )
                return (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    target={target}
                    onSelect={handleSelect}
                    onMarkRead={handleMarkRead}
                    compact
                  />
                )
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 border-t border-[var(--border)] bg-[var(--surface-elevated)]/60">
            <Link
              to="/notifications"
              onClick={() => setOpen(false)}
              className="block w-full text-center text-xs font-medium text-[var(--primary)] hover:underline py-1"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export default NotificationDropdown
