import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { User, Mail, AlertCircle, Loader2 } from 'lucide-react'
import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import PasswordInput from '../../components/auth/PasswordInput'
import {
  authFailure,
  authStart,
  clearError,
  register,
  selectAuthError,
  selectAuthLoading,
} from '../../store/authSlice'
import {
  registerWithMock,
  validateRegisterForm,
} from '../../services/authService'

function Register() {
  const dispatch = useDispatch()
  const loading = useSelector(selectAuthLoading)
  const authError = useSelector(selectAuthError)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [acceptTerms, setAcceptTerms] = useState(false)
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

    const validationErrors = validateRegisterForm({
      name,
      email,
      password,
      confirmPassword,
      acceptTerms,
    })
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    dispatch(authStart())
    try {
      const user = await registerWithMock({
        name,
        email,
        password,
        confirmPassword,
        acceptTerms,
      })
      // PublicRoute performs the single declarative redirect once isAuthenticated updates.
      dispatch(register({ user }))
    } catch (err) {
      dispatch(authFailure(err.message))
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start tracking websites, REST APIs, and incidents in minutes."
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-[var(--primary)] hover:underline"
          >
            Sign in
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
          id="register-name"
          label="Full name"
          type="text"
          icon={User}
          autoComplete="name"
          autoFocus
          placeholder="Jane Doe"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            clearFieldError('name')
          }}
          error={errors.name}
        />

        <AuthInput
          id="register-email"
          label="Email address"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            clearFieldError('email')
          }}
          error={errors.email}
        />

        <PasswordInput
          id="register-password"
          label="Password"
          autoComplete="new-password"
          placeholder="Minimum 8 characters"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value)
            clearFieldError('password')
          }}
          error={errors.password}
        />

        <PasswordInput
          id="register-confirm-password"
          label="Confirm password"
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value)
            clearFieldError('confirmPassword')
          }}
          error={errors.confirmPassword}
        />

        <div>
          <label className="inline-flex items-start gap-2.5 text-xs text-[var(--text-secondary)] select-none cursor-pointer">
            <input
              type="checkbox"
              checked={acceptTerms}
              onChange={(e) => {
                setAcceptTerms(e.target.checked)
                clearFieldError('acceptTerms')
              }}
              aria-invalid={Boolean(errors.acceptTerms)}
              className="mt-0.5 w-4 h-4 rounded border border-[var(--border-strong)] accent-[var(--primary)] shrink-0"
            />
            <span className="leading-relaxed">
              I agree to the{' '}
              <span className="text-[var(--text)] font-medium">
                Terms of Service
              </span>{' '}
              and{' '}
              <span className="text-[var(--text)] font-medium">
                Privacy Policy
              </span>
              .
            </span>
          </label>
          {errors.acceptTerms && (
            <p className="mt-1.5 text-xs text-[var(--danger)]">
              {errors.acceptTerms}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-60 text-[var(--primary-foreground)] text-sm font-medium transition-colors shadow-sm"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          <span>{loading ? 'Creating account...' : 'Create account'}</span>
        </button>
      </form>
    </AuthLayout>
  )
}

export default Register
