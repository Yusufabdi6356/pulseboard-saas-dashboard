const usd0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usd2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatUsd(value: number, cents = false): string {
  return cents ? usd2.format(value) : usd0.format(value);
}

/** $940, $12.9K, $1.2M */
export function formatUsdCompact(value: number): string {
  const abs = Math.abs(value);
  if (abs < 1000) return usd0.format(value);
  if (abs < 1_000_000) return `$${trim(value / 1000)}K`;
  return `$${trim(value / 1_000_000)}M`;
}

function trim(n: number): string {
  return n >= 100 ? n.toFixed(0) : n.toFixed(1).replace(/\.0$/, "");
}

export function formatInt(value: number): string {
  return int.format(value);
}

/** 0.0312 -> "3.1%" */
export function formatPercent(fraction: number, digits = 1): string {
  return `${(fraction * 100).toFixed(digits)}%`;
}

/** Signed change: 0.124 -> "+12.4%", -0.03 -> "−3.0%" */
export function formatChange(fraction: number): string {
  const pct = (fraction * 100).toFixed(1);
  if (fraction > 0) return `+${pct}%`;
  if (fraction < 0) return `−${pct.slice(1)}%`;
  return "0.0%";
}
