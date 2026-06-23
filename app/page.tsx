"use client";

import { useMemo, useState } from "react";
import { TrafficChart } from "@/components/charts";
import { ProductionBar, Sidebar } from "@/components/shell";
import {
  Avatar,
  Icon,
  MetricCard,
  MetricCardSkeleton,
  Panel,
  RowsSkeleton,
  StateBlock,
  StatusPill,
} from "@/components/ui";
import {
  deployments,
  fmtDuration,
  fmtRelative,
  fmtSeconds,
  logs,
  metrics,
  project,
  severityMeta,
  statusMeta,
  type Severity,
} from "@/lib/data";

type View = "ready" | "loading" | "empty" | "error";

const VIEWS: { key: View; label: string }[] = [
  { key: "ready", label: "Ready" },
  { key: "loading", label: "Loading" },
  { key: "empty", label: "Empty" },
  { key: "error", label: "Error" },
];

export default function Page() {
  const [view, setView] = useState<View>("ready");

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="sticky top-0 z-10 flex items-center gap-4 border-b border-[#1a1a1f] bg-surface/80 px-4 py-3 backdrop-blur sm:px-6 lg:px-8">
          <div className="min-w-0">
            <h1 className="truncate text-[17px] font-semibold tracking-tight text-[#fafafa]">Overview</h1>
            <p className="text-[12.5px] text-text-faint">
              {project.name} · {project.region}
            </p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {/* State demo control — flip between live states to inspect each */}
            <div
              role="group"
              aria-label="Preview data state"
              className="hidden items-center gap-0.5 rounded-md border border-[#1d1d22] bg-[#0d0d11] p-0.5 sm:flex"
            >
              {VIEWS.map((v) => (
                <button
                  key={v.key}
                  onClick={() => setView(v.key)}
                  aria-pressed={view === v.key}
                  className={`rounded px-2.5 py-1 text-[12.5px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary ${
                    view === v.key ? "bg-primary/15 text-[#fafafa]" : "text-text-faint hover:text-text-muted"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <button
              className="grid h-8 w-8 place-items-center rounded-md border border-[#1d1d22] bg-[#0d0d11] text-text-faint transition-colors hover:border-[#2a2a31] hover:text-[#fafafa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              aria-label="Notifications"
            >
              <Icon name="bell" className="h-[18px] w-[18px]" />
            </button>
          </div>
        </header>

        <ProductionBar />

        <main className="mx-auto w-full max-w-[1320px] flex-1 space-y-4 px-4 py-5 sm:px-6 lg:px-8">
          {/* Metric cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {view === "loading"
              ? Array.from({ length: 4 }).map((_, i) => <MetricCardSkeleton key={i} />)
              : view === "error"
              ? metrics.map((m) => (
                  <div key={m.key} className="panel relative flex items-center gap-2.5 p-5 text-[13px] text-danger">
                    <Icon name="bell" className="h-4 w-4 shrink-0" />
                    Metrics unavailable
                  </div>
                ))
              : metrics.map((m) => <MetricCard key={m.key} metric={m} />)}
          </div>

          {/* Traffic + logs */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Panel
              title="Traffic & errors"
              subtitle="Requests/min vs 5xx · last 30 minutes"
              className="lg:col-span-2"
              action={
                <div className="flex items-center gap-3 text-[12px] text-text-muted">
                  <span className="flex items-center gap-1.5">
                    <span className="h-1.5 w-3 rounded-full bg-primary" /> Requests
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-0 w-3 border-t border-danger" /> 5xx errors
                  </span>
                </div>
              }
            >
              {view === "loading" ? (
                <div className="h-[240px] animate-pulse rounded bg-white/[0.04]" />
              ) : view === "error" ? (
                <StateBlock
                  tone="danger"
                  icon="bell"
                  title="Couldn't load traffic"
                  body="The metrics backend didn't respond. Data resumes automatically when the connection recovers."
                  action={<RetryButton />}
                />
              ) : view === "empty" ? (
                <StateBlock
                  icon="overview"
                  title="No traffic yet"
                  body="This deployment hasn't served any requests in the selected window."
                />
              ) : (
                <TrafficChart />
              )}
            </Panel>

            <LogsPanel view={view} />
          </div>

          {/* Deployments table */}
          <Panel
            title="Deployments"
            subtitle="Recent builds across production and preview"
            bodyClass="pt-2"
          >
            <DeploymentsTable view={view} />
          </Panel>

          <p className="pt-1 text-[12px] text-text-faint">
            Illustrative data for a representative PaaS project. Use the state control in the header to
            preview the loading, empty, and error states for each panel.
          </p>
        </main>
      </div>
    </div>
  );
}

function RetryButton() {
  return (
    <button className="rounded-md border border-[#1d1d22] bg-[#0d0d11] px-3 py-1.5 text-[13px] font-medium text-text-muted transition-colors hover:border-[#2a2a31] hover:text-[#fafafa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
      Retry
    </button>
  );
}

/* ------------------------------------------------------------ logs panel - */
function LogsPanel({ view }: { view: View }) {
  const [active, setActive] = useState<Set<Severity>>(new Set(["info", "warn", "error"]));
  const [query, setQuery] = useState("");

  const toggle = (s: Severity) =>
    setActive((prev) => {
      const next = new Set(prev);
      next.has(s) ? next.delete(s) : next.add(s);
      return next;
    });

  const filtered = useMemo(
    () =>
      logs.filter(
        (l) => active.has(l.severity) && l.message.toLowerCase().includes(query.toLowerCase().trim())
      ),
    [active, query]
  );

  const sevColor: Record<Severity, string> = {
    info: "text-text-faint",
    warn: "text-warning",
    error: "text-danger",
  };

  return (
    <Panel title="Live logs" subtitle="Streaming · checkout-api">
      {/* Filters */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {(Object.keys(severityMeta) as Severity[]).map((s) => {
          const on = active.has(s);
          return (
            <button
              key={s}
              onClick={() => toggle(s)}
              aria-pressed={on}
              className={`rounded-full px-2.5 py-0.5 text-[11.5px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary ${
                on ? "bg-white/[0.08] text-[#fafafa]" : "text-text-faint hover:text-text-muted"
              }`}
            >
              {severityMeta[s].label}
            </button>
          );
        })}
        <label className="ml-auto flex items-center gap-1.5 rounded-md border border-[#1d1d22] bg-[#0d0d11] px-2 py-1 text-[12.5px]">
          <Icon name="search" className="h-3.5 w-3.5 text-text-faint" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter…"
            aria-label="Filter logs"
            className="w-24 bg-transparent text-text-muted placeholder:text-text-faint focus:outline-none"
          />
        </label>
      </div>

      {view === "loading" ? (
        <RowsSkeleton rows={6} cols={1} />
      ) : view === "error" ? (
        <StateBlock
          tone="danger"
          icon="logs"
          title="Log stream disconnected"
          body="Reconnecting to the log drain…"
          action={<RetryButton />}
        />
      ) : view === "empty" ? (
        <StateBlock icon="logs" title="No logs yet" body="New log lines will appear here as requests come in." />
      ) : filtered.length === 0 ? (
        <StateBlock icon="search" title="No matching logs" body="No lines match the current filter and search." />
      ) : (
        <ul className="-mx-2 max-h-[260px] space-y-px overflow-y-auto font-mono text-[12px]">
          {filtered.map((l) => (
            <li
              key={l.id}
              className="flex items-start gap-2.5 rounded px-2 py-1.5 transition-colors hover:bg-white/[0.03]"
            >
              <span className="w-12 shrink-0 text-text-faint tnum">{fmtSeconds(l.secondsAgo)}</span>
              <span className={`w-10 shrink-0 font-semibold uppercase ${sevColor[l.severity]}`}>
                {l.severity}
              </span>
              <span className="w-16 shrink-0 text-text-faint">{l.source}</span>
              <span className="min-w-0 flex-1 text-text-muted">{l.message}</span>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/* ----------------------------------------------------- deployments table - */
function DeploymentsTable({ view }: { view: View }) {
  if (view === "loading") return <RowsSkeleton rows={6} cols={6} />;
  if (view === "error")
    return (
      <StateBlock
        tone="danger"
        icon="deployments"
        title="Couldn't load deployments"
        body="The build API returned an error. Your deployments are safe — this is a read failure only."
        action={<RetryButton />}
      />
    );
  if (view === "empty")
    return (
      <StateBlock
        icon="deployments"
        title="No deployments yet"
        body="Push to a connected branch or promote a preview to see builds here."
        action={
          <button className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            <Icon name="rocket" className="h-4 w-4" />
            Deploy
          </button>
        }
      />
    );

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-[13.5px]">
        <thead>
          <tr className="text-left text-text-faint">
            <th className="py-2 pr-4 font-medium">Commit</th>
            <th className="py-2 pr-4 font-medium">Branch</th>
            <th className="py-2 pr-4 font-medium">Env</th>
            <th className="py-2 pr-4 font-medium">Status</th>
            <th className="py-2 pr-4 font-medium">Duration</th>
            <th className="py-2 pr-4 font-medium">Author</th>
            <th className="py-2 text-right font-medium">When</th>
          </tr>
        </thead>
        <tbody>
          {deployments.map((d) => {
            const meta = statusMeta[d.status];
            return (
              <tr
                key={d.id}
                tabIndex={0}
                className="cursor-pointer border-t border-[#16161a] outline-none transition-colors hover:bg-white/[0.02] focus-visible:bg-white/[0.03] focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-primary"
              >
                <td className="py-2.5 pr-4">
                  <div className="flex items-center gap-2">
                    <code className="rounded bg-white/[0.05] px-1.5 py-px font-mono text-[11.5px] text-text-muted">
                      {d.sha}
                    </code>
                    <span className="truncate text-[#fafafa]">{d.message}</span>
                  </div>
                </td>
                <td className="py-2.5 pr-4">
                  <span className="inline-flex items-center gap-1 text-text-muted">
                    <Icon name="branch" className="h-3.5 w-3.5 text-text-faint" />
                    {d.branch}
                  </span>
                </td>
                <td className="py-2.5 pr-4 text-text-muted">{d.env}</td>
                <td className="py-2.5 pr-4">
                  <StatusPill tone={meta.tone} label={meta.label} pulse={d.status === "building"} />
                </td>
                <td className="py-2.5 pr-4 text-text-muted tnum">{fmtDuration(d.durationSec)}</td>
                <td className="py-2.5 pr-4">
                  <span className="inline-flex items-center gap-1.5 text-text-muted">
                    <Avatar initials={d.author.initials} hue={d.author.hue} size={18} />
                    {d.author.name}
                  </span>
                </td>
                <td className="py-2.5 text-right text-text-muted tnum">{fmtRelative(d.minutesAgo)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
