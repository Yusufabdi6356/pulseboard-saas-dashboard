"use client";

import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import { formatMonth } from "@/lib/dates";

export interface MovementPoint {
  month: string;
  added: number;
  /** Stored as a negative number so it draws below the baseline. */
  lost: number;
}

/** Column with a 4px rounded data end and a square end on the zero baseline. */
function Column(props: { x?: number; y?: number; width?: number; height?: number; fill?: string; value?: number | number[] }) {
  const { x = 0, y = 0, width = 0, fill } = props;
  const h = props.height ?? 0;
  const top = Math.min(y, y + h);
  const height = Math.abs(h);
  if (height < 0.5) return null;
  const raw = Array.isArray(props.value) ? props.value[1] - props.value[0] : props.value ?? 0;
  const r = Math.min(4, height, width / 2);
  const right = x + width;
  // 1px off the zero line on each side: a 2px surface gap between gained and lost.
  let bottom = top + height;
  let topEdge = top;
  if (raw >= 0) bottom -= 1;
  else topEdge += 1;
  const d =
    raw >= 0
      ? `M${x},${bottom} L${x},${top + r} Q${x},${top} ${x + r},${top} L${right - r},${top} Q${right},${top} ${right},${top + r} L${right},${bottom} Z`
      : `M${x},${topEdge} L${right},${topEdge} L${right},${bottom - r} Q${right},${bottom} ${right - r},${bottom} L${x + r},${bottom} Q${x},${bottom} ${x},${bottom - r} Z`;
  return <path d={d} style={{ fill }} />;
}

function MovementTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as MovementPoint;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-[13px] shadow-lg">
      <p className="text-ink-3">{formatMonth(p.month)}</p>
      <p className="flex items-center gap-2">
        <span className="size-2.5 rounded-sm" style={{ background: "var(--div-pos)" }} aria-hidden="true" />
        {p.added} new
      </p>
      <p className="flex items-center gap-2">
        <span className="size-2.5 rounded-sm" style={{ background: "var(--div-neg)" }} aria-hidden="true" />
        {-p.lost} churned
      </p>
      <p className="mt-1 font-semibold">Net {p.added + p.lost >= 0 ? "+" : ""}{p.added + p.lost}</p>
    </div>
  );
}

export function MovementChart({ data }: { data: MovementPoint[] }) {
  return (
    <div className="h-[240px] w-full" role="img" aria-label="New and churned customers by month">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} stackOffset="sign" margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--grid)" />
          <XAxis
            dataKey="month"
            tickFormatter={(m: string) => formatMonth(m, false)}
            tick={{ fill: "var(--ink-3)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={12}
          />
          <YAxis tick={{ fill: "var(--ink-3)", fontSize: 12 }} tickLine={false} axisLine={false} width={32} allowDecimals={false} className="tnum" />
          <ReferenceLine y={0} stroke="var(--axis)" />
          <Tooltip content={MovementTooltip} cursor={{ fill: "var(--surface-sunk)" }} />
          <Bar dataKey="added" stackId="m" fill="var(--div-pos)" maxBarSize={24} shape={Column} isAnimationActive={false} />
          <Bar dataKey="lost" stackId="m" fill="var(--div-neg)" maxBarSize={24} shape={Column} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
