import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Mail, Shield, CheckCircle2, Lock } from 'lucide-react'
import { selectCurrentUser, updateProfile } from '../../store/authSlice'
import { saveUserProfileSettings } from '../../store/settingsSlice'

function ProfileSettings() {
  const dispatch = useDispatch()
  const user = useSelector(selectCurrentUser)

  const [name, setName] = useState(user?.name || '')
  const [displayName, setDisplayName] = useState(user?.displayName || '')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  const hasChanges =
    name.trim() !== (user?.name || '') ||
    displayName.trim() !== (user?.displayName || '')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!user?.id) return

    const trimmedName = name.trim()
    if (!trimmedName) {
      setError('Full name is required.')
      setSaved(false)
      return
    }

    const trimmedDisplay = displayName.trim()
    dispatch(updateProfile({ name: trimmedName, displayName: trimmedDisplay }))
    dispatch(
      saveUserProfileSettings({
        ownerId: user.id,
        name: trimmedName,
        displayName: trimmedDisplay,
      })
    )
    setError('')
    setSaved(true)
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-semibold text-[var(--text)]">Profile</h3>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage your personal display information across PulseCheck.
        </p>
      </div>

      {/* Avatar summary */}
      <div className="flex items-center gap-4 p-4 rounded-xl border border-[var(--border)] bg-[var(--bg)]">
        <div className="w-14 h-14 rounded-full bg-[var(--primary-soft)] text-[var(--primary)] border border-[var(--primary)]/25 flex items-center justify-center text-lg font-semibold shrink-0">
          {user?.initials || 'PC'}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--text)] truncate">
            {user?.displayName || user?.name || 'Workspace Admin'}
          </p>
          <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
            {user?.email || '—'}
          </p>
          <span className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--surface-elevated)] text-[var(--text-secondary)] border border-[var(--border)]">
            <Shield size={11} />
            {user?.role || 'Administrator'}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg" noValidate>
        <div>
          <label
            htmlFor="settings-full-name"
            className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
          >
            Full name <span className="text-[var(--danger)]">*</span>
          </label>
          <input
            id="settings-full-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              if (error) setError('')
              if (saved) setSaved(false)
            }}
            placeholder="Your full name"
            aria-invalid={Boolean(error)}
            className={`w-full h-10 px-3 rounded-lg border bg-[var(--bg)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/35 transition-colors ${
              error
                ? 'border-[var(--danger)] focus:border-[var(--danger)]'
                : 'border-[var(--border)] focus:border-[var(--primary)]'
            }`}
          />
          {error && (
            <p className="mt-1.5 text-xs text-[var(--danger)]">{error}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="settings-display-name"
            className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
          >
            Display name <span className="text-[var(--text-muted)] font-normal">(optional)</span>
          </label>
          <input
            id="settings-display-name"
            type="text"
            value={displayName}
            onChange={(e) => {
              setDisplayName(e.target.value)
              if (saved) setSaved(false)
            }}
            placeholder="Shown in the sidebar when set"
            className="w-full h-10 px-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary)]/35 transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="settings-email"
            className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
          >
            Email address
          </label>
          <div className="relative">
            <Mail
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              id="settings-email"
              type="email"
              value={user?.email || ''}
              readOnly
              disabled
              className="w-full h-10 pl-9 pr-9 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-sm text-[var(--text-muted)] font-mono-num cursor-not-allowed"
            />
            <Lock
              size={14}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
          </div>
          <p className="mt-1.5 text-[11.5px] text-[var(--text-muted)]">
            Email changes are locked until backend account verification is available.
          </p>
        </div>

        <div className="pt-2 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!hasChanges}
            className="h-9 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-[var(--primary-foreground)] text-sm font-medium transition-colors shadow-sm"
          >
            Save changes
          </button>

          {saved && (
            <span
              role="status"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--success)]"
            >
              <CheckCircle2 size={14} />
              Profile updated locally
            </span>
          )}
        </div>
      </form>
    </div>
  )
}

export default ProfileSettings
