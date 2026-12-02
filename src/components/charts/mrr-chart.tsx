"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import { formatMonth } from "@/lib/dates";
import { formatUsd, formatUsdCompact } from "@/lib/format";
import { useReducedMotion } from "./use-reduced-motion";

export interface MrrPoint {
  month: string;
  mrr: number;
}

function MrrTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload as MrrPoint;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-[13px] shadow-lg">
      <p className="text-ink-3">{formatMonth(point.month)}</p>
      <p className="flex items-center gap-2 font-semibold">
        <span className="inline-block h-0.5 w-3 rounded bg-s1" aria-hidden="true" />
        {formatUsd(point.mrr)} MRR
      </p>
    </div>
  );
}

export function MrrChart({ data }: { data: MrrPoint[] }) {
  const reduce = useReducedMotion();
  const last = data[data.length - 1];
  const peak = Math.max(...data.map((d) => d.mrr));
  const step = peak > 40000 ? 20000 : 10000;
  const top = Math.ceil(peak / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  return (
    <div className="h-[260px] w-full sm:h-[300px]" role="img" aria-label={`MRR by month, ending at ${formatUsd(last.mrr)} in ${formatMonth(last.month)}`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 16, right: 56, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--grid)" strokeWidth={1} />
          <XAxis
            dataKey="month"
            tickFormatter={(m: string) => (m.endsWith("-01") || m === data[0].month ? formatMonth(m) : formatMonth(m, false))}
            tick={{ fill: "var(--ink-3)", fontSize: 12 }}
            tickLine={false}
            axisLine={{ stroke: "var(--axis)" }}
            interval="preserveStartEnd"
            minTickGap={18}
          />
          <YAxis
            domain={[0, top]}
            ticks={ticks}
            tickFormatter={(v: number) => formatUsdCompact(v)}
            tick={{ fill: "var(--ink-3)", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            width={52}
            className="tnum"
          />
          <Tooltip content={MrrTooltip} cursor={{ stroke: "var(--axis)", strokeWidth: 1 }} />
          <Area
            type="monotone"
            dataKey="mrr"
            stroke="var(--series-1)"
            strokeWidth={2}
            fill="var(--series-1)"
            fillOpacity={0.1}
            isAnimationActive={!reduce}
            animationDuration={700}
            activeDot={{ r: 5, fill: "var(--series-1)", stroke: "var(--surface)", strokeWidth: 2 }}
            dot={(props: { cx?: number; cy?: number; index?: number }) => {
              if (props.index !== data.length - 1 || props.cx == null || props.cy == null) return <g key={props.index} />;
              return (
                <g key="end">
                  <circle cx={props.cx} cy={props.cy} r={5} fill="var(--series-1)" stroke="var(--surface)" strokeWidth={2} />
                  <text x={props.cx + 9} y={props.cy + 4} fontSize={12} fontWeight={600} fill="var(--ink)">
                    {formatUsdCompact(last.mrr)}
                  </text>
                </g>
              );
            }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
