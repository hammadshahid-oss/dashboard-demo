import type { Metric, Tone } from "@/lib/data";
import { fmtPct } from "@/lib/data";

/* ---------------------------------------------------------------- icons -- */
// Minimal 24px line icons, stroke = currentColor. Inline to avoid a dep.
const paths: Record<string, React.ReactNode> = {
  overview: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </>
  ),
  deployments: (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
    </>
  ),
  logs: (
    <>
      <path d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" />
      <path d="M8 9h8M8 13h8M8 17h5" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 13a7.6 7.6 0 0 0 0-2l1.7-1.3-1.8-3.1-2 .8a7.6 7.6 0 0 0-1.7-1l-.3-2.1H9.7l-.3 2.1a7.6 7.6 0 0 0-1.7 1l-2-.8-1.8 3.1L5.6 11a7.6 7.6 0 0 0 0 2l-1.7 1.3 1.8 3.1 2-.8c.5.4 1.1.7 1.7 1l.3 2.1h4.6l.3-2.1c.6-.3 1.2-.6 1.7-1l2 .8 1.8-3.1L19.4 13z" />
    </>
  ),
  chevron: <path d="M6 9l6 6 6-6" />,
  chevronRight: <path d="M9 6l6 6-6 6" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </>
  ),
  rocket: (
    <>
      <path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2c.9-.9.9-2.3 0-3.2-.9-.9-2.3-.9-3 .2z" />
      <path d="M9 13l-2-2c1-4 4-7 9-8 0 5-3 8-8 9z" />
      <circle cx="14.5" cy="9.5" r="1.2" />
    </>
  ),
  rollback: (
    <>
      <path d="M4 8h9a5 5 0 0 1 0 10H8" />
      <path d="M4 8l3-3M4 8l3 3" />
    </>
  ),
  branch: (
    <>
      <circle cx="6" cy="6" r="2.5" />
      <circle cx="6" cy="18" r="2.5" />
      <circle cx="18" cy="7" r="2.5" />
      <path d="M6 8.5v7M18 9.5c0 4-4 4-6 5.5" />
    </>
  ),
  panel: (
    <>
      <path d="M12 6v12M6 9l-3 3 3 3M18 9l3 3-3 3" />
    </>
  ),
  bell: (
    <>
      <path d="M6 9a6 6 0 1 1 12 0c0 5 2 6 2 6H4s2-1 2-6z" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </>
  ),
};

export function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: keyof typeof paths;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden
    >
      {paths[name]}
    </svg>
  );
}

/* --------------------------------------------------------- tone tokens --- */
// Semantic status → token classes. Every status color in the app routes
// through here so color always maps to meaning (skill: no arbitrary color).
const toneText: Record<Tone, string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  neutral: "text-text-muted",
};
const toneDot: Record<Tone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  neutral: "bg-text-faint",
};
const toneSpark: Record<Tone, string> = {
  success: "#10b981",
  warning: "#f59e0b",
  danger: "#ef4444",
  neutral: "#0C5CAB",
};
const tonePill: Record<Tone, string> = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  danger: "bg-danger/10 text-danger",
  neutral: "bg-white/[0.06] text-text-muted",
};

/* ----------------------------------------------------------- status pill - */
export function StatusPill({
  tone,
  label,
  pulse = false,
}: {
  tone: Tone;
  label: string;
  pulse?: boolean;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11.5px] font-medium ${tonePill[tone]}`}
    >
      <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${toneDot[tone]}`}>
        {pulse && (
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${toneDot[tone]}`}
          />
        )}
      </span>
      {label}
    </span>
  );
}

/* --------------------------------------------------------------- avatar -- */
export function Avatar({
  initials,
  hue,
  size = 22,
}: {
  initials: string;
  hue: number;
  size?: number;
}) {
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-full font-semibold text-white"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.42,
        background: `linear-gradient(135deg, hsl(${hue} 55% 42%), hsl(${hue} 55% 30%))`,
      }}
      aria-hidden
    >
      {initials}
    </span>
  );
}

/* --------------------------------------------------------------- panel --- */
export function Panel({
  title,
  subtitle,
  action,
  className = "",
  bodyClass = "",
  children,
}: {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
  bodyClass?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`panel relative ${className}`}>
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 px-5 pt-5">
          <div>
            {title && <h2 className="text-[15px] font-semibold text-[#fafafa]">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-[13px] text-text-muted">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={`px-5 pb-5 pt-4 ${bodyClass}`}>{children}</div>
    </section>
  );
}

/* ------------------------------------------------------------ sparkline -- */
export function Sparkline({
  data,
  color = "#0C5CAB",
  width = 100,
  height = 32,
}: {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
}) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const stepX = width / (data.length - 1);
  const y = (v: number) => height - 3 - ((v - min) / span) * (height - 6);
  const pts = data.map((v, i) => [i * stepX, y(v)] as const);
  const line = pts.map(([x, yy], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${yy.toFixed(1)}`).join(" ");
  const area = `${line} L${width} ${height} L0 ${height} Z`;
  const gid = `spark-${color.replace("#", "")}`;
  return (
    <svg width={width} height={height} className="overflow-visible" aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.26} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={2.2} fill={color} />
    </svg>
  );
}

/* ---------------------------------------------------------------- trend -- */
export function Trend({
  delta,
  unit = "pct",
  lowerIsBetter = false,
}: {
  delta: number;
  unit?: "pct" | "abs";
  lowerIsBetter?: boolean;
}) {
  const flat = delta === 0;
  const good = lowerIsBetter ? delta < 0 : delta > 0;
  const up = delta >= 0;
  const tone = flat ? "neutral" : good ? "success" : "danger";
  const label = unit === "pct" ? fmtPct(delta) : `${delta > 0 ? "+" : ""}${delta}`;
  return (
    <span className={`inline-flex items-center gap-0.5 text-[13px] font-medium tnum ${toneText[tone]}`}>
      {!flat && (
        <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden>
          {up ? <path d="M6 9.5V3M6 3L3 6M6 3l3 3" /> : <path d="M6 2.5V9M6 9l3-3M6 9L3 6" />}
        </svg>
      )}
      {label}
    </span>
  );
}

/* ----------------------------------------------------------- metric card - */
export function MetricCard({ metric }: { metric: Metric }) {
  return (
    <div className="panel relative p-5">
      <div className="flex items-center justify-between">
        <p className="eyebrow">{metric.label}</p>
        <span className={`h-1.5 w-1.5 rounded-full ${toneDot[metric.tone]}`} aria-hidden />
      </div>
      <div className="mt-3 flex items-end justify-between gap-3">
        <div>
          <p className="text-[28px] font-semibold leading-none tracking-tight text-[#fafafa] tnum">
            {metric.value}
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <Trend delta={metric.delta} unit={metric.deltaUnit} lowerIsBetter={metric.lowerIsBetter} />
            <span className="text-[12px] text-text-faint">{metric.hint}</span>
          </div>
        </div>
        <Sparkline data={metric.spark} color={toneSpark[metric.tone]} />
      </div>
    </div>
  );
}

/* ----------------------------------------------------- skeleton loaders -- */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-white/[0.06] ${className}`} />;
}

export function MetricCardSkeleton() {
  return (
    <div className="panel relative p-5">
      <Skeleton className="h-3 w-24" />
      <div className="mt-4 flex items-end justify-between">
        <div className="space-y-2.5">
          <Skeleton className="h-7 w-20" />
          <Skeleton className="h-3 w-28" />
        </div>
        <Skeleton className="h-8 w-24" />
      </div>
    </div>
  );
}

export function RowsSkeleton({ rows = 5, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3 py-1">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="grid items-center gap-4" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className="h-3.5" />
          ))}
        </div>
      ))}
    </div>
  );
}

/* --------------------------------------------------- empty / error states */
export function StateBlock({
  tone = "neutral",
  icon,
  title,
  body,
  action,
}: {
  tone?: Tone;
  icon: keyof typeof paths;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  const ring =
    tone === "danger" ? "border-danger/30 bg-danger/[0.04] text-danger" : "border-line bg-white/[0.02] text-text-faint";
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className={`mb-4 grid h-12 w-12 place-items-center rounded-full border ${ring}`}>
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <p className="text-[14px] font-medium text-[#fafafa]">{title}</p>
      <p className="mt-1 max-w-xs text-[13px] leading-relaxed text-text-muted">{body}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
