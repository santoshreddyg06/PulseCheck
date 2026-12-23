import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import {
  requestPasswordResetMock,
  validateForgotPasswordForm,
} from '../../services/authService'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [submittedEmail, setSubmittedEmail] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()

    const validationErrors = validateForgotPasswordForm({ email })
    if (validationErrors.email) {
      setError(validationErrors.email)
      return
    }

    setLoading(true)
    setError('')
    try {
      const result = await requestPasswordResetMock({ email })
      setSubmittedEmail(result.email)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title={submittedEmail ? 'Check your email' : 'Forgot password?'}
      subtitle={
        submittedEmail
          ? 'If an account exists for that email, a mock reset link has been simulated.'
          : 'Enter your email address and we’ll simulate sending a password reset link.'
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
      {submittedEmail ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-xl border border-[var(--success)]/25 bg-[var(--success-soft)] text-sm">
            <CheckCircle2 size={18} className="text-[var(--success)] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="font-medium text-[var(--text)]">Reset link simulated</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)] break-all">
                Destination: <span className="font-mono-num text-[var(--text)]">{submittedEmail}</span>
              </p>
            </div>
          </div>

          <Link
            to="/reset-password"
            className="w-full inline-flex items-center justify-center h-10 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-sm font-medium transition-colors"
          >
            Continue to reset password
          </Link>

          <button
            type="button"
            onClick={() => {
              setSubmittedEmail(null)
              setError('')
            }}
            className="w-full h-9 px-4 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text)] hover:border-[var(--border-strong)] transition-colors"
          >
            Use a different email
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <AuthInput
            id="forgot-email"
            label="Email address"
            type="email"
            icon={Mail}
            autoComplete="email"
            autoFocus
            placeholder="you@company.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (error) setError('')
            }}
            error={error}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 text-[var(--primary-foreground)] text-sm font-medium transition-colors shadow-sm"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            <span>{loading ? 'Sending link...' : 'Send reset link'}</span>
          </button>
        </form>
      )}
    </AuthLayout>
  )
}

export default ForgotPassword
