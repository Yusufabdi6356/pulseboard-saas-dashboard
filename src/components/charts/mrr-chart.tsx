"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";
import { formatMonth } from "@/lib/dates";
import { formatUsd, formatUsdCompact } from "@/lib/format";

export interface MrrPoint {
  month: string;
  mrr: number;
}

function MrrTooltip({ active, payload }: TooltipContentProps<ValueType, NameType>) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload as MrrPoint;
  return (
    <div className="rounded-2xl border border-line bg-surface px-3.5 py-2.5 text-[13px] shadow-lg">
      <p className="font-semibold text-ink-3">{formatMonth(point.month)}</p>
      <p className="flex items-center gap-2 font-bold">
        <span className="inline-block h-1 w-3 rounded-full" style={{ background: "var(--series-mrr)" }} aria-hidden="true" />
        <span className="num">{formatUsd(point.mrr)}</span> MRR
      </p>
    </div>
  );
}

const TICK = { fill: "var(--ink-3)", fontSize: 12, fontWeight: 700 };
const MONO_TICK = { ...TICK, fontWeight: 500, fontFamily: "var(--font-mono-face), monospace" };

export function MrrChart({ data }: { data: MrrPoint[] }) {
  const last = data[data.length - 1];
  const peak = Math.max(...data.map((d) => d.mrr));
  const step = peak > 40000 ? 20000 : 10000;
  const top = Math.ceil(peak / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  return (
    <div
      className="h-[240px] w-full sm:h-[280px]"
      role="img"
      aria-label={`MRR by month, ending at ${formatUsd(last.mrr)} in ${formatMonth(last.month)}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 16, right: 60, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id="pb-mrr-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--series-mrr)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--series-mrr)" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--grid)" strokeWidth={1} />
          <XAxis
            dataKey="month"
            tickFormatter={(m: string) => (m.endsWith("-01") || m === data[0].month ? formatMonth(m) : formatMonth(m, false))}
            tick={TICK}
            tickLine={false}
            axisLine={{ stroke: "var(--axis)", strokeWidth: 2 }}
            interval="preserveStartEnd"
            minTickGap={18}
          />
          <YAxis
            domain={[0, top]}
            ticks={ticks}
            tickFormatter={(v: number) => formatUsdCompact(v)}
            tick={MONO_TICK}
            tickLine={false}
            axisLine={false}
            width={56}
          />
          <Tooltip content={MrrTooltip} cursor={{ stroke: "var(--axis)", strokeWidth: 2 }} />
          <Area
            type="monotone"
            dataKey="mrr"
            stroke="var(--series-mrr)"
            strokeWidth={3.5}
            strokeLinecap="round"
            fill="url(#pb-mrr-fill)"
            isAnimationActive={false}
            activeDot={{ r: 6, fill: "var(--series-mrr)", stroke: "var(--surface)", strokeWidth: 3 }}
            dot={(props: { cx?: number; cy?: number; index?: number }) => {
              if (props.index !== data.length - 1 || props.cx == null || props.cy == null) return <g key={props.index} />;
              return (
                <g key="end">
                  <circle cx={props.cx} cy={props.cy} r={11} fill="var(--series-mrr)" opacity={0.2} />
                  <circle cx={props.cx} cy={props.cy} r={6} fill="var(--series-mrr)" stroke="var(--surface)" strokeWidth={3} />
                  <text
                    x={props.cx + 14}
                    y={props.cy + 4}
                    fontSize={13}
                    fontWeight={600}
                    fill="var(--ink)"
                    style={{ fontFamily: "var(--font-mono-face), monospace" }}
                  >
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
