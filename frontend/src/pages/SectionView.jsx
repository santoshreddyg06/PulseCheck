import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

function SectionView({ title, description, icon: Icon, emptyTitle, emptyDescription, actionLabel, actionTo = '/dashboard' }) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text)]">
          {title}
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {description}
        </p>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 flex flex-col items-center justify-center text-center">
        {Icon && (
          <div className="w-12 h-12 rounded-xl bg-[var(--primary-soft)] text-[var(--primary)] flex items-center justify-center mb-4">
            <Icon size={22} strokeWidth={1.8} />
          </div>
        )}

        <h3 className="text-base font-semibold text-[var(--text)]">
          {emptyTitle}
        </h3>
        <p className="mt-1.5 text-sm text-[var(--text-secondary)] max-w-md">
          {emptyDescription}
        </p>

        {actionLabel && (
          <Link
            to={actionTo}
            className="mt-6 inline-flex items-center gap-1.5 h-9 px-4 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-sm font-medium text-[var(--text)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            <ArrowLeft size={15} />
            <span>{actionLabel}</span>
          </Link>
        )}
      </div>
    </div>
  )
}

export default SectionView
