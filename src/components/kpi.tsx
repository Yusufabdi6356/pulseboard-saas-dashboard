import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { formatMonth } from "@/lib/dates";
import { formatChange } from "@/lib/format";
import type { Kpi } from "@/lib/metrics";
import { Sparkline } from "@/components/charts/sparkline";

export function Delta({ kpi, upIsGood = true, prefix = "vs", against }: { kpi: Kpi; upIsGood?: boolean; prefix?: string; against?: string }) {
  if (kpi.change === null || kpi.comparedTo === null) {
    return <p className="text-[13px] text-ink-3">No earlier period to compare</p>;
  }
  const up = kpi.change > 0.0005;
  const down = kpi.change < -0.0005;
  const good = (up && upIsGood) || (down && !upIsGood);
  const bad = (down && upIsGood) || (up && !upIsGood);
  const Icon = up ? ArrowUpRight : down ? ArrowDownRight : Minus;
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 text-[13px]">
      <span className={`inline-flex items-center gap-0.5 font-semibold ${good ? "text-good" : bad ? "text-bad" : "text-ink-2"}`}>
        <Icon className="size-4" aria-hidden="true" />
        {formatChange(kpi.change)}
      </span>
      <span className="text-ink-3">
        {against ?? `${prefix} ${formatMonth(kpi.comparedTo)}`}
      </span>
    </p>
  );
}

export function StatTile({
  label,
  value,
  kpi,
  upIsGood = true,
  deltaPrefix,
  against,
  note,
}: {
  label: string;
  value: string;
  kpi: Kpi;
  upIsGood?: boolean;
  deltaPrefix?: string;
  against?: string;
  note?: string;
}) {
  return (
    <div className="flex flex-col gap-1.5 px-5 py-4">
      <p className="text-ink-2">{label}</p>
      <div className="flex items-end justify-between gap-3">
        <p className="text-[26px] leading-none font-semibold tracking-tight">{value}</p>
        <Sparkline values={kpi.trend} />
      </div>
      <Delta kpi={kpi} upIsGood={upIsGood} prefix={deltaPrefix} against={against} />
      {note && <p className="text-[12px] text-ink-3">{note}</p>}
    </div>
  );
}
