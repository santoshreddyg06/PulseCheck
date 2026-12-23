import { useState } from 'react'
import { useSelector } from 'react-redux'
import { User, Palette, Bell, UserCog, ShieldCheck } from 'lucide-react'
import { selectCurrentUserId } from '../store/authSlice'
import ProfileSettings from '../components/settings/ProfileSettings'
import AppearanceSettings from '../components/settings/AppearanceSettings'
import NotificationPreferences from '../components/settings/NotificationPreferences'
import AccountSettings from '../components/settings/AccountSettings'
import SecuritySettings from '../components/settings/SecuritySettings'

const SECTIONS = [
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'appearance', label: 'Appearance', icon: Palette },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'account', label: 'Account', icon: UserCog },
  { key: 'security', label: 'Security', icon: ShieldCheck },
]

function Settings() {
  const [activeTab, setActiveTab] = useState('profile')
  const currentUserId = useSelector(selectCurrentUserId)

  const renderSection = () => {
    switch (activeTab) {
      case 'appearance':
        return <AppearanceSettings />
      case 'notifications':
        return <NotificationPreferences key={currentUserId || 'anon'} />
      case 'account':
        return <AccountSettings />
      case 'security':
        return <SecuritySettings />
      case 'profile':
      default:
        return <ProfileSettings key={currentUserId || 'anon'} />
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Page Header */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text)]">
            Settings
          </h2>
          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[var(--surface-elevated)] text-[var(--text-muted)] border border-[var(--border)]">
            Saved locally
          </span>
        </div>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage your profile, theme, alert preferences, account session, and security options.
        </p>
      </div>

      {/* Responsive Settings Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Section Navigation */}
        <nav
          aria-label="Settings sections"
          className="lg:col-span-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible p-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)]"
        >
          {SECTIONS.map((section) => {
            const Icon = section.icon
            const isActive = activeTab === section.key
            return (
              <button
                key={section.key}
                type="button"
                onClick={() => setActiveTab(section.key)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-2.5 px-3 h-9 rounded-lg text-[13.5px] whitespace-nowrap shrink-0 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                  isActive
                    ? 'bg-[var(--surface-active)] text-[var(--primary)] font-medium'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]'
                }`}
              >
                <Icon
                  size={16}
                  strokeWidth={isActive ? 2.1 : 1.75}
                  className="shrink-0"
                />
                <span>{section.label}</span>
              </button>
            )
          })}
        </nav>

        {/* Active Panel */}
        <section className="lg:col-span-9 min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
          {renderSection()}
        </section>
      </div>
    </div>
  )
}

export default Settings
