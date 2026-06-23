// Atlas — deployments & observability console (illustrative mock data).
// Modelled on a Vercel/Render-style PaaS. All data is DETERMINISTIC: it is
// generated from a fixed seed against a fixed time baseline so the server and
// client render byte-identical output (no Math.random()/Date.now() at module
// scope → no React hydration mismatch).

// ---- deterministic primitives -------------------------------------------
// mulberry32: tiny seeded PRNG. Same seed → same stream, every render.
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fixed "current time" — every relative timestamp is measured from here, so
// "2m ago" is stable across renders rather than drifting with the wall clock.
const NOW = Date.UTC(2026, 5, 15, 14, 32, 0); // 2026-06-15 14:32 UTC

// ---- project + workspace -------------------------------------------------
export const project = {
  name: "checkout-api",
  org: "northwind",
  region: "iad1 · Washington, D.C.",
  framework: "Next.js",
};

export const projects = [
  { name: "checkout-api", status: "ready" as const },
  { name: "marketing-web", status: "ready" as const },
  { name: "billing-worker", status: "building" as const },
  { name: "edge-gateway", status: "error" as const },
];

export const nav = [
  { label: "Overview", icon: "overview" as const },
  { label: "Deployments", icon: "deployments" as const },
  { label: "Logs", icon: "logs" as const },
  { label: "Settings", icon: "settings" as const },
];

// ---- people --------------------------------------------------------------
type Author = { name: string; initials: string; hue: number };
const authors: Author[] = [
  { name: "Priya Nair", initials: "PN", hue: 210 },
  { name: "Marco Bianchi", initials: "MB", hue: 152 },
  { name: "Dana Olsen", initials: "DO", hue: 280 },
  { name: "Sam Park", initials: "SP", hue: 32 },
  { name: "Lena Fischer", initials: "LF", hue: 340 },
];

// ---- current production deployment --------------------------------------
export type DeployStatus = "ready" | "building" | "error" | "queued" | "canceled";

export const production = {
  sha: "a3f9c21",
  branch: "main",
  message: "Cache idempotency keys for 24h (#1492)",
  author: authors[0],
  status: "ready" as DeployStatus,
  minutesAgo: 14,
  durationSec: 84,
};

// ---- service health metrics (4 KPI cards) -------------------------------
// Each metric carries a sparkline and a delta vs the previous window. Tone is
// derived from thresholds — never assigned arbitrarily (skill rule: color
// must map to a token + threshold, not vibes).
export type Tone = "success" | "warning" | "danger" | "neutral";

export type Metric = {
  key: string;
  label: string;
  value: string;
  delta: number; // percent (or absolute for counts)
  deltaUnit: "pct" | "abs";
  lowerIsBetter: boolean;
  hint: string;
  spark: number[];
  tone: Tone;
};

// 24-point sparkline with gentle seeded drift around a base value.
function series(seed: number, base: number, jitter: number, trend = 0) {
  const r = rng(seed);
  return Array.from({ length: 24 }, (_, i) => {
    const drift = trend * (i / 23);
    const noise = (r() - 0.5) * 2 * jitter;
    return Math.max(0, +(base + drift + noise).toFixed(2));
  });
}

const reqSpark = series(11, 11.8, 1.4, 1.2);
const latSpark = series(22, 252, 36, -28);
const errSpark = series(33, 0.46, 0.18, -0.08);
const instSpark = series(44, 17, 1.2, 1.4);

// Threshold helpers — the single source of truth for status color.
const latencyTone = (ms: number): Tone => (ms > 800 ? "danger" : ms > 500 ? "warning" : "success");
const errorTone = (pct: number): Tone => (pct > 1 ? "danger" : pct > 0.5 ? "warning" : "success");

export const metrics: Metric[] = [
  {
    key: "requests",
    label: "Requests / min",
    value: "12.4k",
    delta: 8.2,
    deltaUnit: "pct",
    lowerIsBetter: false,
    hint: "vs prev. hour",
    spark: reqSpark,
    tone: "neutral",
  },
  {
    key: "latency",
    label: "p95 latency",
    value: "248 ms",
    delta: -6.1,
    deltaUnit: "pct",
    lowerIsBetter: true,
    hint: "SLO < 500 ms",
    spark: latSpark,
    tone: latencyTone(248),
  },
  {
    key: "errors",
    label: "Error rate",
    value: "0.42%",
    delta: 0.05,
    deltaUnit: "pct",
    lowerIsBetter: true,
    hint: "5xx / total",
    spark: errSpark,
    tone: errorTone(0.42),
  },
  {
    key: "instances",
    label: "Active instances",
    value: "18",
    delta: 2,
    deltaUnit: "abs",
    lowerIsBetter: false,
    hint: "2 scaling up",
    spark: instSpark,
    tone: "neutral",
  },
];

// ---- traffic timeline (one chart that answers a real question) ----------
// Requests vs 5xx errors over the last 30 minutes — "did the last deploy spike
// errors?" is the on-call question this view exists to answer.
export type TrafficPoint = { t: string; requests: number; errors: number };

export const traffic: TrafficPoint[] = (() => {
  const r = rng(77);
  return Array.from({ length: 30 }, (_, i) => {
    const minsAgo = 29 - i;
    const d = new Date(NOW - minsAgo * 60_000);
    const hh = String(d.getUTCHours()).padStart(2, "0");
    const mm = String(d.getUTCMinutes()).padStart(2, "0");
    const base = 11.5 + Math.sin(i / 4) * 1.1 + (r() - 0.5);
    // A small error bump around the deploy (~14m ago) that then recovers.
    const proximity = Math.max(0, 1 - Math.abs(minsAgo - 14) / 6);
    const errors = +(8 + proximity * 34 + r() * 6).toFixed(0);
    return { t: `${hh}:${mm}`, requests: +base.toFixed(2), errors };
  });
})();

// ---- deployments table ---------------------------------------------------
export type Deployment = {
  id: string;
  sha: string;
  branch: string;
  message: string;
  env: "Production" | "Preview";
  status: DeployStatus;
  durationSec: number;
  author: Author;
  minutesAgo: number;
};

export const deployments: Deployment[] = [
  { id: "dpl_9f2", sha: "a3f9c21", branch: "main", message: "Cache idempotency keys for 24h", env: "Production", status: "ready", durationSec: 84, author: authors[0], minutesAgo: 14 },
  { id: "dpl_9e7", sha: "7c1b8d4", branch: "feat/checkout-v2", message: "Split payment intent creation", env: "Preview", status: "building", durationSec: 47, author: authors[2], minutesAgo: 22 },
  { id: "dpl_9d1", sha: "b40e6aa", branch: "fix/rate-limit", message: "Lower burst ceiling to 200 rps", env: "Preview", status: "error", durationSec: 31, author: authors[3], minutesAgo: 38 },
  { id: "dpl_9c4", sha: "5db2f10", branch: "main", message: "Bump @stripe/sdk to 14.2.0", env: "Production", status: "ready", durationSec: 92, author: authors[1], minutesAgo: 96 },
  { id: "dpl_9b8", sha: "e8a7c33", branch: "chore/bump-deps", message: "Weekly dependency refresh", env: "Preview", status: "canceled", durationSec: 12, author: authors[4], minutesAgo: 142 },
  { id: "dpl_9a0", sha: "2f6d901", branch: "feat/edge-cache", message: "Edge-cache product catalog reads", env: "Preview", status: "ready", durationSec: 68, author: authors[2], minutesAgo: 188 },
  { id: "dpl_98c", sha: "c19be57", branch: "main", message: "Retry failed webhooks with backoff", env: "Production", status: "ready", durationSec: 79, author: authors[0], minutesAgo: 1340 },
];

// ---- logs ----------------------------------------------------------------
export type Severity = "info" | "warn" | "error";
export type LogLine = {
  id: number;
  secondsAgo: number;
  severity: Severity;
  source: string;
  message: string;
};

export const logs: LogLine[] = [
  { id: 1, secondsAgo: 8, severity: "info", source: "edge", message: "GET /v1/checkout/session 200 — 41ms" },
  { id: 2, secondsAgo: 19, severity: "warn", source: "rate-limit", message: "Client 9c2e approaching burst ceiling (188/200 rps)" },
  { id: 3, secondsAgo: 27, severity: "info", source: "payments", message: "PaymentIntent pi_3Q… confirmed (idempotency hit)" },
  { id: 4, secondsAgo: 44, severity: "error", source: "payments", message: "Stripe webhook 503 — retrying in 2s (attempt 1/5)" },
  { id: 5, secondsAgo: 61, severity: "info", source: "edge", message: "POST /v1/checkout/confirm 200 — 112ms" },
  { id: 6, secondsAgo: 73, severity: "warn", source: "cache", message: "Idempotency cache miss for key chk_8821 — recomputing" },
  { id: 7, secondsAgo: 95, severity: "error", source: "db", message: "Connection pool exhausted (20/20) — queuing request" },
  { id: 8, secondsAgo: 118, severity: "info", source: "build", message: "Deployment dpl_9f2 promoted to production" },
  { id: 9, secondsAgo: 140, severity: "info", source: "edge", message: "GET /v1/products 200 — 28ms (edge cache)" },
  { id: 10, secondsAgo: 167, severity: "warn", source: "payments", message: "Latency p95 above 400ms for /v1/refunds" },
  { id: 11, secondsAgo: 201, severity: "info", source: "edge", message: "GET /healthz 200 — 3ms" },
];

// ---- formatting ----------------------------------------------------------
export function fmtDuration(sec: number) {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return s ? `${m}m ${s}s` : `${m}m`;
}

export function fmtRelative(minutes: number) {
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const h = Math.floor(minutes / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function fmtSeconds(seconds: number) {
  if (seconds < 60) return `${seconds}s ago`;
  return fmtRelative(Math.floor(seconds / 60));
}

export const fmtPct = (v: number) => `${v > 0 ? "+" : ""}${v.toFixed(1)}%`;

// Status → label + token. Single source of truth for deployment status color.
export const statusMeta: Record<DeployStatus, { label: string; tone: Tone }> = {
  ready: { label: "Ready", tone: "success" },
  building: { label: "Building", tone: "warning" },
  error: { label: "Error", tone: "danger" },
  queued: { label: "Queued", tone: "neutral" },
  canceled: { label: "Canceled", tone: "neutral" },
};

export const severityMeta: Record<Severity, { label: string; tone: Tone }> = {
  info: { label: "Info", tone: "neutral" },
  warn: { label: "Warn", tone: "warning" },
  error: { label: "Error", tone: "danger" },
};
