function AuthInput({
  id,
  label,
  type = 'text',
  icon: Icon,
  error,
  rightLabel,
  className = '',
  ...props
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <label
          htmlFor={id}
          className="block text-xs font-medium text-[var(--text-secondary)]"
        >
          {label}
        </label>
        {rightLabel}
      </div>

      <div className="relative">
        {Icon && (
          <Icon
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          type={type}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full h-10 ${Icon ? 'pl-9' : 'pl-3'} pr-3 rounded-lg border bg-[var(--bg)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/35 transition-colors ${
            error
              ? 'border-[var(--danger)] focus:border-[var(--danger)]'
              : 'border-[var(--border)] focus:border-[var(--primary)]'
          } ${className}`}
          {...props}
        />
      </div>

      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-[var(--danger)]">
          {error}
        </p>
      )}
    </div>
  )
}

export default AuthInput
