import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { LogOut, UserCheck, Shield, Calendar, Hash } from 'lucide-react'
import { logout, selectCurrentUser } from '../../store/authSlice'
import { formatTimestamp } from '../../data/monitoringData'

function AccountSettings() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector(selectCurrentUser)

  const handleSignOut = () => {
    dispatch(logout())
    navigate('/login', { replace: true })
  }

  const rows = [
    {
      label: 'Account Name',
      value: user?.displayName || user?.name || '—',
      icon: UserCheck,
    },
    {
      label: 'Role',
      value: user?.role || 'Administrator',
      icon: Shield,
    },
    {
      label: 'Account ID',
      value: user?.id || '—',
      icon: Hash,
      mono: true,
    },
    {
      label: 'Session Created',
      value: user?.createdAt ? formatTimestamp(user.createdAt) : 'Available after next sign-in',
      icon: Calendar,
      mono: Boolean(user?.createdAt),
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-semibold text-[var(--text)]">Account</h3>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Review your current account details and manage this browser tab&apos;s session.
        </p>
      </div>

      <dl className="divide-y divide-[var(--border)] rounded-xl border border-[var(--border)] bg-[var(--bg)] overflow-hidden max-w-2xl">
        {rows.map((row) => {
          const Icon = row.icon
          return (
            <div
              key={row.label}
              className="flex items-center justify-between gap-4 px-4 py-3.5"
            >
              <dt className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <Icon size={15} className="text-[var(--text-muted)] shrink-0" />
                {row.label}
              </dt>
              <dd
                className={`text-sm font-medium text-[var(--text)] text-right truncate ${
                  row.mono ? 'font-mono-num' : ''
                }`}
              >
                {row.value}
              </dd>
            </div>
          )
        })}
      </dl>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4 sm:p-5 max-w-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h4 className="text-sm font-semibold text-[var(--text)]">
            Sign out of this account
          </h4>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            Ends your session in this tab and any other tabs signed into the same account. Your saved monitors, incidents, and notifications remain intact.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-lg border border-[var(--danger)]/35 bg-[var(--danger-soft)] text-[var(--danger)] text-sm font-medium hover:border-[var(--danger)]/60 transition-colors shrink-0 self-start sm:self-center"
        >
          <LogOut size={15} />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  )
}

export default AccountSettings
