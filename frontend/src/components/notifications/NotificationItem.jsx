import { Check, Trash2, ArrowUpRight } from 'lucide-react'
import {
  NOTIFICATION_TYPE_META,
  formatRelativeTime,
} from '../../data/notificationsData'
import NotificationTypeIcon from './NotificationTypeIcon'

function NotificationItem({
  notification,
  target,
  onSelect,
  onMarkRead,
  onDelete,
  compact = false,
}) {
  const typeMeta =
    NOTIFICATION_TYPE_META[notification.type] ||
    NOTIFICATION_TYPE_META.system_update
  const isUnread = !notification.read

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(notification, target)
    }
  }

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onSelect(notification, target)}
      onKeyDown={handleKeyDown}
      className={`group relative flex items-start gap-3 text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--primary)] border-l-[3px] ${
        compact ? 'px-3.5 py-3' : 'px-4 sm:px-5 py-4'
      } ${
        isUnread
          ? 'border-l-[var(--primary)] bg-[var(--primary-soft)]/35 hover:bg-[var(--primary-soft)]/55'
          : 'border-l-transparent hover:bg-[var(--surface-hover)]'
      }`}
    >
      <NotificationTypeIcon
        type={notification.type}
        size={compact ? 'sm' : 'md'}
      />

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              {isUnread && (
                <span
                  className="w-2 h-2 rounded-full bg-[var(--primary)] shrink-0"
                  aria-label="Unread"
                />
              )}
              <p
                className={`text-[13.5px] leading-snug truncate ${
                  isUnread
                    ? 'font-semibold text-[var(--text)]'
                    : 'font-medium text-[var(--text-secondary)]'
                }`}
              >
                {notification.title}
              </p>
            </div>
          </div>

          <time
            dateTime={notification.timestamp}
            className="text-[11px] text-[var(--text-muted)] whitespace-nowrap shrink-0 mt-0.5"
          >
            {formatRelativeTime(notification.timestamp)}
          </time>
        </div>

        {notification.description && (
          <p
            className={`mt-1 text-xs leading-relaxed text-[var(--text-secondary)] ${
              compact ? 'line-clamp-2' : ''
            }`}
          >
            {notification.description}
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10.5px] font-medium bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
              {typeMeta.label}
            </span>
            {target && (
              <span className="inline-flex items-center gap-0.5 text-[11.5px] font-medium text-[var(--primary)]">
                <span>{target.label}</span>
                <ArrowUpRight size={12} />
              </span>
            )}
          </div>

          {/* Actions — stopPropagation ensures buttons never trigger card navigation */}
          <div className="flex items-center gap-1">
            {isUnread && onMarkRead && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  onMarkRead(notification.id)
                }}
                aria-label={`Mark "${notification.title}" as read`}
                title="Mark as read"
                className="inline-flex items-center gap-1 h-7 px-2 rounded-md text-[11.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--primary)] hover:bg-[var(--surface-elevated)] border border-transparent hover:border-[var(--border)] transition-colors"
              >
                <Check size={13} />
                {!compact && <span>Mark read</span>}
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation()
                  onDelete(notification.id)
                }}
                aria-label={`Delete "${notification.title}"`}
                title="Delete notification"
                className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] transition-colors"
              >
                <Trash2 size={13} />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

export default NotificationItem
