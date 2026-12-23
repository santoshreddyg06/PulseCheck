import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { Mail, AlertCircle, Loader2 } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import PasswordInput from '../../components/auth/PasswordInput'
import {
  authFailure,
  authStart,
  clearError,
  login,
  selectAuthError,
  selectAuthLoading,
} from '../../store/authSlice'
import { loginWithMock, validateLoginForm } from '../../services/authService'

function Login() {
  const dispatch = useDispatch()
  const loading = useSelector(selectAuthLoading)
  const authError = useSelector(selectAuthError)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(true)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    dispatch(clearError())
  }, [dispatch])

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }
    if (authError) {
      dispatch(clearError())
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const validationErrors = validateLoginForm({ email, password })
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    dispatch(authStart())
    try {
      const user = await loginWithMock({ email, password })
      // PublicRoute performs the single declarative redirect once isAuthenticated updates.
      dispatch(login({ user, rememberMe }))
    } catch (err) {
      dispatch(authFailure(err.message))
    }
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to monitor uptime, incidents, and service performance."
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-medium text-[var(--primary)] hover:underline"
          >
            Create account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {authError && (
          <div
            role="alert"
            className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg border border-[var(--danger)]/35 bg-[var(--danger-soft)] text-xs text-[var(--danger)]"
          >
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        <AuthInput
          id="login-email"
          label="Email address"
          type="email"
          icon={Mail}
          autoComplete="email"
          autoFocus
          placeholder="you@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            clearFieldError('email')
          }}
          error={errors.email}
        />

        <PasswordInput
          id="login-password"
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            clearFieldError('password')
          }}
          error={errors.password}
          rightLabel={
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-[var(--primary)] hover:underline"
            >
              Forgot password?
            </Link>
          }
        />

        <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] select-none cursor-pointer">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 rounded border border-[var(--border-strong)] accent-[var(--primary)]"
          />
          <span>Remember me on this device</span>
        </label>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 text-[var(--primary-foreground)] text-sm font-medium transition-colors shadow-sm"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          <span>{loading ? 'Signing in...' : 'Sign in'}</span>
        </button>

        <p className="text-[11.5px] text-center text-[var(--text-muted)] pt-1">
          Mock auth: any valid email &amp; 8+ char password gets its own isolated workspace.
        </p>
      </form>
    </AuthLayout>
  )
}

export default Login
