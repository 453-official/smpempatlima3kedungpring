"use client";

/** Lightweight, accessible data-visualization components (tanpa dependency eksternal). */

export interface ChartDatum {
  label: string;
  value: number;
  color?: string;
}

const DEFAULT_COLORS = ["#1e4fd6", "#5cc8f2", "#f59e42", "#10b981", "#d9a521", "#8b5cf6", "#ef4444"];

export function DonutChart({ data, title, size = 180, totalLabel }: { data: ChartDatum[]; title?: string; size?: number; totalLabel?: string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const radius = size / 2 - 14;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <figure className="flex flex-col items-center gap-4 sm:flex-row sm:items-start" aria-label={title}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} role="img" aria-hidden>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e2e8f0" strokeWidth="14" />
          {total > 0 &&
            data.map((d, i) => {
              const frac = d.value / total;
              const dash = frac * circumference;
              const seg = (
                <circle
                  key={d.label}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  fill="none"
                  stroke={d.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length]}
                  strokeWidth="14"
                  strokeDasharray={`${dash} ${circumference - dash}`}
                  strokeDashoffset={-offset}
                  transform={`rotate(-90 ${size / 2} ${size / 2})`}
                  strokeLinecap="butt"
                >
                  <title>{`${d.label}: ${d.value}`}</title>
                </circle>
              );
              offset += dash;
              return seg;
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-navy-deep">{total}</span>
          <span className="text-xs text-muted-foreground">{totalLabel ?? "Total"}</span>
        </div>
      </div>
      <figcaption className="w-full">
        {title && <p className="mb-2 text-sm font-semibold text-navy-deep">{title}</p>}
        <ul className="grid gap-1.5 text-sm">
          {data.map((d, i) => (
            <li key={d.label} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rounded-sm" style={{ background: d.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length] }} aria-hidden />
                {d.label}
              </span>
              <span className="font-semibold tabular-nums">{d.value}{total > 0 ? ` (${Math.round((d.value / total) * 100)}%)` : ""}</span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}

export function BarChart({ data, title, unit = "", maxValue }: { data: ChartDatum[]; title?: string; unit?: string; maxValue?: number }) {
  const max = maxValue ?? Math.max(1, ...data.map((d) => d.value));
  return (
    <figure className="w-full" aria-label={title}>
      {title && <figcaption className="mb-3 text-sm font-semibold text-navy-deep">{title}</figcaption>}
      <ul className="grid gap-3">
        {data.map((d, i) => {
          const pct = Math.round((d.value / max) * 100);
          return (
            <li key={d.label}>
              <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                <span className="truncate">{d.label}</span>
                <span className="shrink-0 font-semibold tabular-nums">{d.value}{unit}</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-muted" role="presentation">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${Math.max(2, pct)}%`, background: d.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length] }}
                  aria-hidden
                />
              </div>
              {/* data table fallback for screen readers */}
              <span className="sr-only">{d.label}: {d.value}{unit}</span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

export function ProgressIndicator({ label, value, max = 100 }: { label: string; value: number; max?: number }) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span>{label}</span>
        <span className="font-semibold tabular-nums">{pct}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full rounded-full bg-gradient-to-r from-royal to-cyan-soft" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
