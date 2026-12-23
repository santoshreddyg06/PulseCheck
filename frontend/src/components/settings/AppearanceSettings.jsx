import { Moon, Sun, Check } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'

const THEME_OPTIONS = [
  {
    key: 'dark',
    label: 'Dark theme',
    description: 'Low-glare charcoal surfaces designed for monitoring consoles.',
    icon: Moon,
    previewBg: '#0b0e14',
    previewSurface: '#111622',
    previewBorder: '#1e2636',
    previewBar: '#6366f1',
  },
  {
    key: 'light',
    label: 'Light theme',
    description: 'Crisp high-contrast layout suited for bright workspaces.',
    icon: Sun,
    previewBg: '#f6f8fb',
    previewSurface: '#ffffff',
    previewBorder: '#e5e9f0',
    previewBar: '#4f46e5',
  },
]

function AppearanceSettings() {
  const { theme, setTheme } = useTheme()

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-semibold text-[var(--text)]">Appearance</h3>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Choose how PulseCheck looks across all pages. Changes apply immediately and persist on refresh.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
        {THEME_OPTIONS.map((option) => {
          const Icon = option.icon
          const isActive = theme === option.key

          return (
            <button
              key={option.key}
              type="button"
              onClick={() => setTheme(option.key)}
              aria-pressed={isActive}
              className={`group text-left rounded-xl border p-4 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                isActive
                  ? 'border-[var(--primary)] bg-[var(--primary-soft)]/35'
                  : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--border-strong)]'
              }`}
            >
              {/* Mini UI preview */}
              <div
                className="h-20 rounded-lg border p-2.5 flex gap-2 mb-3.5"
                style={{
                  backgroundColor: option.previewBg,
                  borderColor: option.previewBorder,
                }}
                aria-hidden="true"
              >
                <div
                  className="w-8 rounded border"
                  style={{
                    backgroundColor: option.previewSurface,
                    borderColor: option.previewBorder,
                  }}
                />
                <div className="flex-1 flex flex-col gap-1.5">
                  <div
                    className="h-3 w-1/2 rounded-sm"
                    style={{ backgroundColor: option.previewBar }}
                  />
                  <div
                    className="flex-1 rounded border"
                    style={{
                      backgroundColor: option.previewSurface,
                      borderColor: option.previewBorder,
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                  <Icon size={16} className={isActive ? 'text-[var(--primary)]' : 'text-[var(--text-muted)]'} />
                  {option.label}
                </span>

                {isActive && (
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[var(--primary)] text-[var(--primary-foreground)]">
                    <Check size={12} strokeWidth={2.5} />
                  </span>
                )}
              </div>

              <p className="mt-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                {option.description}
              </p>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default AppearanceSettings
