import { useState } from 'react'
import { Info, CheckCircle2 } from 'lucide-react'
import PasswordInput from '../auth/PasswordInput'
import { MIN_PASSWORD_LENGTH } from '../../services/authService'

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: '', color: 'var(--border-strong)' }
  let score = 0
  if (password.length >= MIN_PASSWORD_LENGTH) score += 1
  if (password.length >= 12) score += 1
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1

  const levels = [
    { label: 'Weak', color: 'var(--danger)' },
    { label: 'Weak', color: 'var(--danger)' },
    { label: 'Fair', color: 'var(--warning)' },
    { label: 'Good', color: 'var(--primary)' },
    { label: 'Strong', color: 'var(--success)' },
  ]
  return { score, ...levels[score] }
}

function SecuritySettings() {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState('')

  const strength = getPasswordStrength(newPassword)

  const clearField = (field) => {
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
    if (notice) setNotice('')
  }

  const handleSubmit = (event) => {
    event.preventDefault()

    const nextErrors = {}
    if (!currentPassword) {
      nextErrors.currentPassword = 'Current password is required.'
    }
    if (!newPassword) {
      nextErrors.newPassword = 'New password is required.'
    } else if (newPassword.length < MIN_PASSWORD_LENGTH) {
      nextErrors.newPassword = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`
    }
    if (!confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your new password.'
    } else if (newPassword !== confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.'
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    // Never store or process passwords in frontend state/localStorage.
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setErrors({})
    setNotice(
      'Validation passed. Actual password changes will be enabled once backend authentication is connected.'
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-semibold text-[var(--text)]">Security</h3>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage your password and authentication security settings.
        </p>
      </div>

      <div className="flex items-start gap-2.5 px-3.5 py-3 rounded-xl bg-[var(--warning-soft)]/50 border border-[var(--warning)]/30 text-xs text-[var(--text-secondary)] max-w-lg">
        <Info size={15} className="shrink-0 mt-0.5 text-[var(--warning)]" />
        <span>
          <strong className="font-medium text-[var(--text)]">Frontend preview:</strong>{' '}
          Password changes are not persisted or processed in mock mode and no passwords are ever stored in localStorage. Real password updates will be enabled after backend integration.
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg" noValidate>
        <PasswordInput
          id="security-current-password"
          label="Current password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => {
            setCurrentPassword(e.target.value)
            clearField('currentPassword')
          }}
          error={errors.currentPassword}
        />

        <div className="space-y-2">
          <PasswordInput
            id="security-new-password"
            label="New password"
            autoComplete="new-password"
            placeholder="Minimum 8 characters"
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value)
              clearField('newPassword')
            }}
            error={errors.newPassword}
          />

          {newPassword && (
            <div className="space-y-1">
              <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className="h-1 rounded-full transition-colors"
                    style={{
                      backgroundColor:
                        step <= strength.score
                          ? strength.color
                          : 'var(--border)',
                    }}
                  />
                ))}
              </div>
              <p className="text-[11.5px] text-[var(--text-muted)]">
                Password strength:{' '}
                <span className="font-medium" style={{ color: strength.color }}>
                  {strength.label}
                </span>
              </p>
            </div>
          )}
        </div>

        <PasswordInput
          id="security-confirm-password"
          label="Confirm new password"
          autoComplete="new-password"
          placeholder="Re-enter your new password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value)
            clearField('confirmPassword')
          }}
          error={errors.confirmPassword}
        />

        <div className="pt-2 flex flex-col gap-3">
          <button
            type="submit"
            className="self-start h-9 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-sm font-medium transition-colors shadow-sm"
          >
            Validate password update
          </button>

          {notice && (
            <div
              role="status"
              className="flex items-start gap-2 px-3 py-2.5 rounded-lg border border-[var(--success)]/25 bg-[var(--success-soft)] text-xs text-[var(--text)]"
            >
              <CheckCircle2 size={15} className="text-[var(--success)] shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}
        </div>
      </form>
    </div>
  )
}

export default SecuritySettings
