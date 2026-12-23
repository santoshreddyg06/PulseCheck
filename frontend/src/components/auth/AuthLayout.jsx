import { Link } from 'react-router-dom'
import BrandLogo from '../common/BrandLogo'
import ThemeToggle from '../common/ThemeToggle'

function AuthLayout({ title, subtitle, footer, children }) {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)] flex flex-col">
      {/* Subtle top bar matching main app branding */}
      <header className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between shrink-0">
        <Link
          to="/login"
          className="inline-flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded-lg"
        >
          <BrandLogo size={32} />
          <span className="text-[15px] font-semibold tracking-tight text-[var(--text)]">
            PulseCheck
          </span>
        </Link>

        <ThemeToggle />
      </header>

      {/* Centered auth card */}
      <main className="flex-1 flex items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-[420px] space-y-5">
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-sm">
            <div className="mb-6">
              <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[var(--text)]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  {subtitle}
                </p>
              )}
            </div>

            {children}
          </div>

          {footer && (
            <div className="text-center text-sm text-[var(--text-secondary)]">
              {footer}
            </div>
          )}

          <p className="text-center text-[11.5px] text-[var(--text-muted)]">
            PulseCheck · Mock frontend authentication (no real credentials stored)
          </p>
        </div>
      </main>
    </div>
  )
}

export default AuthLayout
