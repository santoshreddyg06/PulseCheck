import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'

function UptimeTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload

  return (
    <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-2 shadow-lg">
      <p className="text-[11px] font-medium text-[var(--text-muted)] mb-1">
        {label}
      </p>
      <p className="text-sm font-semibold text-[var(--success)] font-mono-num">
        {point.uptime.toFixed(2)}% uptime
      </p>
      <p className="text-[11px] text-[var(--text-muted)] font-mono-num mt-0.5">
        {point.checks.toLocaleString('en-US')} checks
      </p>
    </div>
  )
}

function UptimeChart({ points, rangeLabel, averageFormatted }) {
  return (
    <section className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 sm:mb-5">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text)]">
            Uptime Trend
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Availability percentage across {rangeLabel.toLowerCase()} (mock historical data)
          </p>
        </div>
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium font-mono-num bg-[var(--success-soft)] text-[var(--success)] border border-[var(--success)]/20">
          Avg {averageFormatted}
        </span>
      </div>

      {points.length === 0 ? (
        <div className="h-[240px] flex items-center justify-center text-sm text-[var(--text-muted)]">
          No historical uptime data available for this range.
        </div>
      ) : (
        <div className="h-[230px] sm:h-[260px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={points}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="uptimeFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--success)" stopOpacity={0.24} />
                  <stop offset="100%" stopColor="var(--success)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="var(--border)"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                dy={8}
              />
              <YAxis
                width={52}
                domain={[99, 100]}
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                tickFormatter={(value) => `${value.toFixed(1)}%`}
              />
              <Tooltip content={<UptimeTooltip />} />
              <Area
                type="monotone"
                dataKey="uptime"
                name="Uptime"
                stroke="var(--success)"
                strokeWidth={2}
                fill="url(#uptimeFill)"
                isAnimationActive={false}
                activeDot={{
                  r: 4,
                  fill: 'var(--success)',
                  stroke: 'var(--surface)',
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}

export default UptimeChart
