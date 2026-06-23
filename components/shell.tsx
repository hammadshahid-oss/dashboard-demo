"use client";

import { useState } from "react";
import { Avatar, Icon, StatusPill } from "@/components/ui";
import {
  fmtDuration,
  fmtRelative,
  nav,
  production,
  project,
  projects,
  statusMeta,
} from "@/lib/data";

/* ------------------------------------------------------------- sidebar --- */
export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [active, setActive] = useState("Overview");
  const [projectOpen, setProjectOpen] = useState(false);

  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-[#1a1a1f] bg-[#0a0a0c] py-4 transition-[width] duration-200 lg:flex ${
        collapsed ? "w-[68px] px-2" : "w-[244px] px-3"
      }`}
    >
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-1.5 pb-4">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-primary to-primary-dark text-sm font-bold text-white">
          A
        </span>
        {!collapsed && (
          <div className="leading-tight">
            <p className="text-[13px] font-semibold text-[#fafafa]">Atlas</p>
            <p className="text-[11px] text-text-faint">{project.org}</p>
          </div>
        )}
      </div>

      {/* Project switcher */}
      <div className="relative pb-3">
        <button
          onClick={() => setProjectOpen((o) => !o)}
          aria-expanded={projectOpen}
          aria-haspopup="listbox"
          className="flex w-full items-center gap-2 rounded-md border border-[#1d1d22] bg-[#0d0d11] px-2.5 py-2 text-left text-[13px] transition-colors hover:border-[#2a2a31] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <span className="h-2 w-2 shrink-0 rounded-full bg-success" aria-hidden />
          {!collapsed && (
            <>
              <span className="min-w-0 flex-1 truncate font-medium text-[#fafafa]">{project.name}</span>
              <Icon name="chevron" className="h-4 w-4 shrink-0 text-text-faint" />
            </>
          )}
        </button>

        {projectOpen && !collapsed && (
          <ul
            role="listbox"
            className="panel absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden p-1"
          >
            {projects.map((p) => {
              const meta = statusMeta[p.status];
              return (
                <li key={p.name}>
                  <button
                    role="option"
                    aria-selected={p.name === project.name}
                    className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[13px] text-text-muted transition-colors hover:bg-white/[0.04] hover:text-[#fafafa] focus-visible:bg-white/[0.04] focus-visible:outline-none"
                  >
                    <span className={`h-2 w-2 shrink-0 rounded-full ${dotFor(p.status)}`} aria-hidden />
                    <span className="min-w-0 flex-1 truncate">{p.name}</span>
                    <span className="text-[11px] text-text-faint">{meta.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-0.5">
        {nav.map((n) => {
          const isActive = active === n.label;
          return (
            <button
              key={n.label}
              onClick={() => setActive(n.label)}
              aria-current={isActive ? "page" : undefined}
              title={collapsed ? n.label : undefined}
              className={`group flex items-center gap-2.5 rounded-md px-2 py-2 text-[13.5px] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                collapsed ? "justify-center" : ""
              } ${
                isActive
                  ? "bg-primary/12 font-medium text-[#fafafa]"
                  : "text-text-muted hover:bg-white/[0.04] hover:text-[#fafafa]"
              }`}
            >
              <Icon
                name={n.icon}
                className={`h-[18px] w-[18px] shrink-0 ${
                  isActive ? "text-primary" : "text-text-faint group-hover:text-text-muted"
                }`}
              />
              {!collapsed && n.label}
            </button>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        className="mt-auto flex items-center gap-2.5 rounded-md px-2 py-2 text-[13px] text-text-faint transition-colors hover:bg-white/[0.04] hover:text-text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <Icon name="panel" className={`h-[18px] w-[18px] shrink-0 transition-transform ${collapsed ? "rotate-180" : ""}`} />
        {!collapsed && "Collapse"}
      </button>
    </aside>
  );
}

function dotFor(status: keyof typeof statusMeta) {
  const tone = statusMeta[status].tone;
  return tone === "success"
    ? "bg-success"
    : tone === "warning"
    ? "bg-warning"
    : tone === "danger"
    ? "bg-danger"
    : "bg-text-faint";
}

/* -------------------------------------------------- production status bar */
// The "is prod healthy, and what changed?" answer — always in view at the top.
export function ProductionBar() {
  const meta = statusMeta[production.status];
  const building = production.status === "building";
  return (
    <div className="border-b border-[#1a1a1f] bg-[#0b0b0e]">
      <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-3 px-4 py-3.5 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <span className="eyebrow shrink-0">Production</span>
          <StatusPill tone={meta.tone} label={meta.label} pulse={building} />
          <div className="min-w-0">
            <p className="truncate text-[13.5px] font-medium text-[#fafafa]">{production.message}</p>
            <div className="mt-0.5 flex items-center gap-2 text-[12px] text-text-faint">
              <code className="rounded bg-white/[0.05] px-1.5 py-px font-mono text-[11.5px] text-text-muted">
                {production.sha}
              </code>
              <span className="flex items-center gap-1">
                <Icon name="branch" className="h-3.5 w-3.5" />
                {production.branch}
              </span>
              <span aria-hidden>·</span>
              <span className="inline-flex items-center gap-1.5">
                <Avatar initials={production.author.initials} hue={production.author.hue} size={16} />
                {production.author.name}
              </span>
              <span aria-hidden>·</span>
              <span className="tnum">
                {fmtRelative(production.minutesAgo)} in {fmtDuration(production.durationSec)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 md:ml-auto">
          <button className="flex items-center gap-1.5 rounded-md border border-[#1d1d22] bg-[#0d0d11] px-3 py-1.5 text-[13px] font-medium text-text-muted transition-colors hover:border-[#2a2a31] hover:text-[#fafafa] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            <Icon name="rollback" className="h-4 w-4" />
            Rollback
          </button>
          <button className="flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[13px] font-medium text-white transition-colors hover:bg-primary-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            <Icon name="rocket" className="h-4 w-4" />
            Promote
          </button>
        </div>
      </div>
    </div>
  );
}
