import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Bell, CheckCheck, CheckCircle2, X } from 'lucide-react'
import {
  deleteNotification,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  selectNotifications,
  selectUnreadNotificationCount,
} from '../store/notificationsSlice'
import { selectCurrentUserId } from '../store/authSlice'
import { selectMonitors } from '../store/monitorsSlice'
import { selectIncidents } from '../store/incidentsSlice'
import { resolveNotificationTarget } from '../data/notificationsData'
import NotificationItem from '../components/notifications/NotificationItem'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread' },
  { key: 'read', label: 'Read' },
]

function Notifications() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const currentUserId = useSelector(selectCurrentUserId)
  const notifications = useSelector(selectNotifications)
  const unreadCount = useSelector(selectUnreadNotificationCount)
  const monitors = useSelector(selectMonitors)
  const incidents = useSelector(selectIncidents)

  const [filter, setFilter] = useState('all')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(timer)
  }, [toast])

  const counts = useMemo(
    () => ({
      all: notifications.length,
      unread: unreadCount,
      read: notifications.length - unreadCount,
    }),
    [notifications.length, unreadCount]
  )

  const filteredNotifications = useMemo(() => {
    if (filter === 'unread') return notifications.filter((item) => !item.read)
    if (filter === 'read') return notifications.filter((item) => item.read)
    return notifications
  }, [notifications, filter])

  const showToast = (message) => {
    setToast({ message, id: Date.now() })
  }

  const handleMarkRead = (id) => {
    if (!currentUserId) return
    dispatch(markNotificationAsRead({ id, ownerId: currentUserId }))
  }

  const handleMarkAllRead = () => {
    if (!currentUserId || unreadCount === 0) return
    dispatch(markAllNotificationsAsRead({ ownerId: currentUserId }))
    showToast('All notifications marked as read.')
  }

  const handleDelete = (id) => {
    if (!currentUserId) return
    dispatch(deleteNotification({ id, ownerId: currentUserId }))
    showToast('Notification deleted.')
  }

  const handleSelect = (notification, target) => {
    if (!notification.read) {
      handleMarkRead(notification.id)
    }
    if (target?.to) {
      navigate(target.to)
    }
  }

  const emptyCopy = {
    all: {
      title: 'No notifications yet',
      description:
        'When monitors change status, incidents open, or system updates arrive, they will appear here.',
    },
    unread: {
      title: "You're all caught up",
      description: 'There are no unread notifications waiting for your attention.',
    },
    read: {
      title: 'No read notifications',
      description: 'Notifications you mark as read will be collected here.',
    },
  }[filter]

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text)]">
              Notifications
            </h2>
            {unreadCount > 0 ? (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium font-mono-num bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary)]/25">
                {unreadCount} unread
              </span>
            ) : (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--success-soft)] text-[var(--success)] border border-[var(--success)]/20">
                All read
              </span>
            )}
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
              Mock data · saved locally
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Stay on top of monitor alerts, latency warnings, incident updates, and platform changes.
          </p>
        </div>

        <button
          type="button"
          onClick={handleMarkAllRead}
          disabled={unreadCount === 0}
          className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-sm font-medium text-[var(--text)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shrink-0 self-start sm:self-auto"
        >
          <CheckCheck size={16} strokeWidth={1.9} />
          <span>Mark all as read</span>
        </button>
      </div>

      {/* Filter Tabs + List */}
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        <div
          className="px-4 sm:px-5 py-3.5 border-b border-[var(--border)] flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter notifications"
        >
          {FILTERS.map((item) => {
            const isActive = filter === item.key
            return (
              <button
                key={item.key}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFilter(item.key)}
                className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium border transition-colors ${
                  isActive
                    ? 'bg-[var(--surface-active)] text-[var(--primary)] border-[var(--primary)]/30'
                    : 'bg-[var(--bg)] text-[var(--text-secondary)] border-[var(--border)] hover:text-[var(--text)] hover:border-[var(--border-strong)]'
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`font-mono-num text-[11px] ${
                    isActive ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'
                  }`}
                >
                  {counts[item.key]}
                </span>
              </button>
            )
          })}
        </div>

        {filteredNotifications.length === 0 ? (
          <div className="px-6 py-16 flex flex-col items-center justify-center text-center">
            <div className="w-11 h-11 rounded-xl bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)] flex items-center justify-center mb-3.5">
              <Bell size={20} strokeWidth={1.8} />
            </div>
            <h3 className="text-sm font-semibold text-[var(--text)]">
              {emptyCopy.title}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] max-w-sm">
              {emptyCopy.description}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {filteredNotifications.map((notification) => {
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
                  onDelete={handleDelete}
                />
              )
            })}
          </div>
        )}
      </section>

      {/* Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 max-w-sm flex items-center gap-2.5 px-4 py-3 rounded-lg border border-[var(--success)]/35 bg-[var(--surface-elevated)] shadow-xl text-sm font-medium text-[var(--text)]"
        >
          <CheckCircle2 size={17} className="text-[var(--success)] shrink-0" />
          <span className="truncate">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 text-[var(--text-muted)] hover:text-[var(--text)] shrink-0"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  )
}

export default Notifications
