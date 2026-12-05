"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import { formatMonth } from "@/lib/dates";

export interface MovementPoint {
  month: string;
  added: number;
  /** Stored as a negative number so it draws below the baseline. */
  lost: number;
}

/** Fully rounded column, held 2px off the zero line so gained and lost read as two shapes. */
function Column(props: { x?: number; y?: number; width?: number; height?: number; fill?: string; value?: number | number[] }) {
  const { x = 0, y = 0, width = 0, fill } = props;
  const h = props.height ?? 0;
  let top = Math.min(y, y + h);
  let height = Math.abs(h);
  if (height < 0.5) return null;
  const raw = Array.isArray(props.value) ? props.value[1] - props.value[0] : (props.value ?? 0);
  if (raw >= 0) height -= 2;
  else {
    top += 2;
    height -= 2;
  }
  if (height < 1) height = 1;
  const r = Math.min(10, height / 2, width / 2);
  return <rect x={x} y={top} width={width} height={height} rx={r} ry={r} style={{ fill }} />;
}

function MovementTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload as MovementPoint;
  return (
    <div className="rounded-2xl border border-line bg-surface px-3.5 py-2.5 text-[13px] shadow-lg">
      <p className="font-semibold text-ink-3">{formatMonth(p.month)}</p>
      <p className="flex items-center gap-2">
        <span className="size-2.5 rounded-full" style={{ background: "var(--series-new)" }} aria-hidden="true" />
        <span className="num">{p.added}</span> new
      </p>
      <p className="flex items-center gap-2">
        <span className="size-2.5 rounded-full" style={{ background: "var(--series-lost)" }} aria-hidden="true" />
        <span className="num">{-p.lost}</span> churned
      </p>
      <p className="mt-1 font-bold">
        Net{" "}
        <span className="num">
          {p.added + p.lost >= 0 ? "+" : ""}
          {p.added + p.lost}
        </span>
      </p>
    </div>
  );
}

const TICK = { fill: "var(--ink-3)", fontSize: 12, fontWeight: 700 };

export function MovementChart({ data }: { data: MovementPoint[] }) {
  return (
    <div className="h-[220px] w-full sm:h-[240px]" role="img" aria-label="New and churned customers by month">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} stackOffset="sign" margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap="22%">
          <CartesianGrid vertical={false} stroke="var(--grid)" strokeDasharray="0" />
          <XAxis
            dataKey="month"
            tickFormatter={(m: string) => formatMonth(m, false)}
            tick={TICK}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={12}
          />
          <YAxis
            tick={{ ...TICK, fontWeight: 500, fontFamily: "var(--font-mono-face), monospace" }}
            tickLine={false}
            axisLine={false}
            width={34}
            allowDecimals={false}
          />
          <ReferenceLine y={0} stroke="var(--axis)" strokeWidth={2} />
          <Tooltip content={MovementTooltip} cursor={{ fill: "var(--surface-sunk)", radius: 12 }} />
          <Bar dataKey="added" stackId="m" fill="var(--series-new)" maxBarSize={38} shape={Column} isAnimationActive={false} />
          <Bar dataKey="lost" stackId="m" fill="var(--series-lost)" maxBarSize={38} shape={Column} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
