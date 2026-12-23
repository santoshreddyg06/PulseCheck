import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import PasswordInput from '../../components/auth/PasswordInput'
import {
  resetPasswordMock,
  validateResetPasswordForm,
} from '../../services/authService'

function ResetPassword() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [completed, setCompleted] = useState(false)

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const validationErrors = validateResetPasswordForm({
      password,
      confirmPassword,
    })
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setLoading(true)
    try {
      await resetPasswordMock({ password, confirmPassword })
      setCompleted(true)
    } catch (err) {
      setErrors({ password: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title={completed ? 'Password updated' : 'Set a new password'}
      subtitle={
        completed
          ? 'Your mock password reset succeeded. You can now sign in.'
          : 'Choose a strong password with at least 8 characters.'
      }
      footer={
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 font-medium text-[var(--primary)] hover:underline"
        >
          <ArrowLeft size={14} />
          <span>Back to sign in</span>
        </Link>
      }
    >
      {completed ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-xl border border-[var(--success)]/25 bg-[var(--success-soft)] text-sm">
            <CheckCircle2 size={18} className="text-[var(--success)] shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-[var(--text)]">Password reset complete</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                This was a frontend simulation; no real credentials were modified.
              </p>
            </div>
          </div>

          <Link
            to="/login"
            className="w-full inline-flex items-center justify-center h-10 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-sm font-medium transition-colors"
          >
            Sign in to PulseCheck
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <PasswordInput
            id="reset-password"
            label="New password"
            autoComplete="new-password"
            autoFocus
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              clearFieldError('password')
            }}
            error={errors.password}
          />

          <PasswordInput
            id="reset-confirm-password"
            label="Confirm new password"
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value)
              clearFieldError('confirmPassword')
            }}
            error={errors.confirmPassword}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 text-[var(--primary-foreground)] text-sm font-medium transition-colors shadow-sm"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            <span>{loading ? 'Updating password...' : 'Reset password'}</span>
          </button>
        </form>
      )}
    </AuthLayout>
  )
}

export default ResetPassword
