import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts'

function LatencyTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] px-3 py-2 shadow-lg space-y-1">
      <p className="text-[11px] font-medium text-[var(--text-muted)]">
        {label}
      </p>
      {payload.map((entry) => (
        <div
          key={entry.dataKey}
          className="flex items-center justify-between gap-4 text-xs"
        >
          <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: entry.color }}
              aria-hidden="true"
            />
            {entry.name}
          </span>
          <span className="font-mono-num font-medium text-[var(--text)]">
            {entry.value} ms
          </span>
        </div>
      ))}
    </div>
  )
}

function ResponseTimeChart({ points, latencyMetrics, rangeLabel }) {
  return (
    <section className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4 sm:mb-5">
        <div>
          <h3 className="text-sm font-semibold text-[var(--text)]">
            Response Time (Avg / Min / Max)
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Latency spread in milliseconds over {rangeLabel.toLowerCase()}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num">
          <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span className="w-2.5 h-0.5 rounded-full bg-[var(--success)]" aria-hidden="true" />
            Min {latencyMetrics.min} ms
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--text)] font-medium">
            <span className="w-2.5 h-0.5 rounded-full bg-[var(--primary)]" aria-hidden="true" />
            Avg {latencyMetrics.avg} ms
          </span>
          <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
            <span className="w-2.5 h-0.5 rounded-full bg-[var(--warning)]" aria-hidden="true" />
            Max {latencyMetrics.max} ms
          </span>
        </div>
      </div>

      {points.length === 0 ? (
        <div className="h-[240px] flex items-center justify-center text-sm text-[var(--text-muted)]">
          No latency records available for this range.
        </div>
      ) : (
        <div className="h-[230px] sm:h-[260px] w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={points}
              margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
            >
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
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                tickFormatter={(value) => `${value}ms`}
              />
              <Tooltip content={<LatencyTooltip />} />
              <Line
                type="monotone"
                dataKey="maxLatency"
                name="Max"
                stroke="var(--warning)"
                strokeWidth={1.75}
                strokeDasharray="4 4"
                dot={false}
                isAnimationActive={false}
                activeDot={{ r: 3.5, fill: 'var(--warning)', stroke: 'var(--surface)', strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="avgLatency"
                name="Average"
                stroke="var(--primary)"
                strokeWidth={2.25}
                dot={false}
                isAnimationActive={false}
                activeDot={{ r: 4, fill: 'var(--primary)', stroke: 'var(--surface)', strokeWidth: 2 }}
              />
              <Line
                type="monotone"
                dataKey="minLatency"
                name="Min"
                stroke="var(--success)"
                strokeWidth={1.75}
                dot={false}
                isAnimationActive={false}
                activeDot={{ r: 3.5, fill: 'var(--success)', stroke: 'var(--surface)', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  )
}

export default ResponseTimeChart
