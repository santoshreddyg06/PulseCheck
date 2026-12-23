import {
  ServerOff,
  Server,
  Gauge,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import { NOTIFICATION_TYPE_META } from '../../data/notificationsData'

const ICON_MAP = {
  monitor_down: ServerOff,
  monitor_recovered: Server,
  performance_degradation: Gauge,
  incident_created: AlertTriangle,
  incident_resolved: CheckCircle2,
  system_update: Sparkles,
}

const TONE_STYLES = {
  danger: 'bg-[var(--danger-soft)] text-[var(--danger)] border-[var(--danger)]/25',
  warning: 'bg-[var(--warning-soft)] text-[var(--warning)] border-[var(--warning)]/25',
  success: 'bg-[var(--success-soft)] text-[var(--success)] border-[var(--success)]/25',
  primary: 'bg-[var(--primary-soft)] text-[var(--primary)] border-[var(--primary)]/25',
}

function NotificationTypeIcon({ type, size = 'md' }) {
  const meta = NOTIFICATION_TYPE_META[type] || NOTIFICATION_TYPE_META.system_update
  const Icon = ICON_MAP[type] || Sparkles
  const toneClass = TONE_STYLES[meta.tone] || TONE_STYLES.primary
  const boxSize = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9'
  const iconSize = size === 'sm' ? 15 : 16

  return (
    <span
      className={`inline-flex items-center justify-center rounded-lg border shrink-0 ${boxSize} ${toneClass}`}
      aria-hidden="true"
    >
      <Icon size={iconSize} strokeWidth={1.9} />
    </span>
  )
}

export default NotificationTypeIcon
