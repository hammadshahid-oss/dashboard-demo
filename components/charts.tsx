"use client";

import {
  Area,
  ComposedChart,
  CartesianGrid,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { traffic } from "@/lib/data";

const tick = { fill: "#71717a", fontSize: 11 };
const grid = "#18181d";

function Tip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color?: string }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="panel relative rounded-lg px-3 py-2 text-[13px] shadow-xl">
      <div className="mb-1.5 font-medium text-[#fafafa] tnum">{label}</div>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2.5 text-text-muted">
          <span className="inline-block h-2 w-2 rounded-[2px]" style={{ background: p.color }} />
          <span>{p.name}</span>
          <span className="ml-auto pl-6 font-medium text-[#fafafa] tnum">
            {p.name === "Requests" ? `${p.value.toFixed(1)}k` : p.value}
          </span>
        </div>
      ))}
    </div>
  );
}

/* Requests (filled area) vs 5xx errors (line) over the last 30 min. The marked
   line is the production deploy ~14m ago — the spike-and-recover that follows
   is the whole reason an on-call engineer opens this view. */
export function TrafficChart() {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <ComposedChart data={traffic} margin={{ top: 6, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="req" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0C5CAB" stopOpacity={0.4} />
            <stop offset="100%" stopColor="#0C5CAB" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke={grid} />
        <XAxis dataKey="t" tickLine={false} axisLine={false} tick={tick} dy={4} interval={5} />
        <YAxis
          yAxisId="req"
          tickLine={false}
          axisLine={false}
          tick={tick}
          tickFormatter={(v) => `${v}k`}
          width={46}
        />
        <YAxis yAxisId="err" orientation="right" hide />
        <Tooltip content={<Tip />} cursor={{ stroke: "#2a2a31" }} />
        <ReferenceLine
          yAxisId="req"
          x={traffic[traffic.length - 15]?.t}
          stroke="#3f3f46"
          strokeDasharray="3 3"
          label={{ value: "deploy", fill: "#71717a", fontSize: 10, position: "insideTopRight" }}
        />
        <Area
          yAxisId="req"
          type="monotone"
          dataKey="requests"
          name="Requests"
          stroke="#0C5CAB"
          strokeWidth={2}
          fill="url(#req)"
        />
        <Line
          yAxisId="err"
          type="monotone"
          dataKey="errors"
          name="5xx errors"
          stroke="#ef4444"
          strokeWidth={1.6}
          dot={false}
        />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
