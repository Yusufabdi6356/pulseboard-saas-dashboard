import { formatMonth } from "@/lib/dates";
import { formatChange } from "@/lib/format";
import type { Kpi } from "@/lib/metrics";

/** Direction of a KPI change and whether that direction is good news. */
export function changeTone(kpi: Kpi, upIsGood = true) {
  const change = kpi.change ?? 0;
  const up = change > 0.0005;
  const down = change < -0.0005;
  const good = (up && upIsGood) || (down && !upIsGood);
  const bad = (down && upIsGood) || (up && !upIsGood);
  const arrow = up ? "↑" : down ? "↓" : "→";
  // formatChange carries its own sign; the arrow already says the direction.
  const pct = kpi.change === null ? "" : formatChange(kpi.change).replace(/^[+−]/, "");
  return { up, down, good, bad, arrow, pct };
}

/** "↑ 47.0%" in a white pill, for the glass MRR card. */
export function ChangePill({ kpi, upIsGood = true }: { kpi: Kpi; upIsGood?: boolean }) {
  if (kpi.change === null || kpi.comparedTo === null) {
    return <span className="text-[13px] font-semibold">No earlier period to compare</span>;
  }
  const t = changeTone(kpi, upIsGood);
  return (
    <span
      className={`num inline-block rounded-full bg-white px-2.5 py-1 text-[13px] font-semibold tracking-normal ${
        t.good ? "text-[#0f7a4c]" : t.bad ? "text-[#b0124f]" : "text-[#474e6d]"
      }`}
    >
      <span aria-hidden="true">{t.arrow} </span>
      <span className="sr-only">{t.up ? "Up" : t.down ? "Down" : "Unchanged"} </span>
      {t.pct}
      <span className="sr-only"> since {formatMonth(kpi.comparedTo)}</span>
    </span>
  );
}

/** Plain-text change line, e.g. "↑ 50.4% vs May" or "↓ 24.5% · getting better". */
export function ChangeText({
  kpi,
  upIsGood = true,
  against,
  verdict = false,
  className = "",
}: {
  kpi: Kpi;
  upIsGood?: boolean;
  against?: string;
  verdict?: boolean;
  className?: string;
}) {
  if (kpi.change === null || kpi.comparedTo === null) {
    return <p className={`text-[13px] font-semibold ${className}`}>No earlier period to compare</p>;
  }
  const t = changeTone(kpi, upIsGood);
  const tail = verdict
    ? t.good
      ? "getting better"
      : t.bad
        ? "getting worse"
        : "about the same"
    : (against ?? `vs ${formatMonth(kpi.comparedTo, false)}`);
  return (
    <p className={`text-[13px] font-bold ${className}`}>
      <span aria-hidden="true">{t.arrow} </span>
      <span className="sr-only">{t.up ? "Up" : t.down ? "Down" : "Unchanged"} </span>
      <span className="num tracking-normal">{t.pct}</span> {verdict ? "· " : ""}
      {tail}
    </p>
  );
}

/** Frosted figure on the gradient band. */
export function GlassStat({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) {
  return (
    <div className="pb-glass rounded-[24px] p-[22px]">
      <p className="text-[14px] font-semibold">{label}</p>
      <p className="num mt-2.5 text-[34px] leading-tight font-semibold">{value}</p>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
