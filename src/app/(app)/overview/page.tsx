import type { Metadata } from "next";
import Link from "next/link";
import { MovementChart } from "@/components/charts/movement-chart";
import { MrrChart } from "@/components/charts/mrr-chart";
import { Delta, StatTile } from "@/components/kpi";
import { PageHeader, Panel } from "@/components/page-header";
import { getDataset, getSeries } from "@/lib/data";
import { formatMonth } from "@/lib/dates";
import { formatInt, formatPercent, formatUsd } from "@/lib/format";
import { PERIODS, parsePeriod, summarizePeriod } from "@/lib/metrics";
import { CUSTOMER_PLAN_ORDER, CUSTOMER_PLANS } from "@/lib/plans";

export const metadata: Metadata = { title: "Overview" };

const PLAN_COLOR = { starter: "var(--series-1)", growth: "var(--series-2)", scale: "var(--series-3)" } as const;

export default async function OverviewPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const periodId = parsePeriod((await searchParams).period);
  const period = PERIODS.find((p) => p.id === periodId)!;
  const series = getSeries();
  const { asOf } = getDataset();
  const summary = summarizePeriod(series, period.months);
  const window = series.slice(-period.months);
  const latest = series[series.length - 1];

  const planRows = CUSTOMER_PLAN_ORDER.map((id) => ({
    id,
    name: CUSTOMER_PLANS[id].name,
    customers: latest.customersByPlan[id],
    mrr: latest.mrrByPlan[id],
    share: latest.mrr ? latest.mrrByPlan[id] / latest.mrr : 0,
  }));
  const totalNew = window.reduce((s, p) => s + p.newCustomers, 0);
  const totalLost = window.reduce((s, p) => s + p.churnedCustomers, 0);

  return (
    <div>
      <PageHeader title="Overview" description={`Fernway subscription revenue, figures as of ${formatMonth(asOf.slice(0, 7))} month end.`}>
        <nav aria-label="Reporting period" className="inline-flex rounded-lg border border-line bg-surface p-1">
          {PERIODS.map((p) => {
            const active = p.id === periodId;
            return (
              <Link
                key={p.id}
                href={`/overview?period=${p.id}`}
                scroll={false}
                aria-current={active ? "true" : undefined}
                aria-label={p.long}
                className={`grid h-8 min-w-11 place-items-center rounded-md px-3 text-[13px] font-medium transition-colors ${
                  active ? "bg-ink text-surface" : "text-ink-2 hover:bg-sunk hover:text-ink"
                }`}
              >
                {p.label}
              </Link>
            );
          })}
        </nav>
      </PageHeader>

      {/* KPI band: MRR is the one hero figure, the other three are a quieter strip. */}
      <Panel className="overflow-hidden">
        <div className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,2fr)]">
          <div className="border-b border-line px-5 py-5 lg:border-r lg:border-b-0 lg:px-6" data-testid="kpi-mrr">
            <p className="text-ink-2">Monthly recurring revenue</p>
            <p className="mt-2 text-[48px] leading-none font-semibold tracking-tight sm:text-[56px]">{formatUsd(summary.mrr.value)}</p>
            <div className="mt-3">
              <Delta kpi={summary.mrr} />
            </div>
            <p className="mt-4 max-w-[40ch] text-[13px] text-ink-3">
              {formatInt(totalNew)} customers joined and {formatInt(totalLost)} left in the {period.long.toLowerCase()}.
            </p>
          </div>
          <div className="grid divide-y divide-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <StatTile label="Active customers" value={formatInt(summary.active.value)} kpi={summary.active} />
            <StatTile
              label="Churn rate"
              value={formatPercent(summary.churn.value)}
              kpi={summary.churn}
              upIsGood={false}
              against={`vs the ${period.months} months before`}
              note="Average monthly logo churn"
            />
            <StatTile label="ARPU" value={formatUsd(summary.arpu.value, true)} kpi={summary.arpu} note="MRR per active customer" />
          </div>
        </div>
      </Panel>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(0,1fr)]">
        <Panel className="p-5">
          <h2 className="font-semibold">MRR by month</h2>
          <p className="text-[13px] text-ink-3">Month-end MRR, {period.long.toLowerCase()}</p>
          <div className="mt-4">
            <MrrChart data={window.map((p) => ({ month: p.month, mrr: p.mrr }))} />
          </div>
          <details className="mt-3 text-[13px]">
            <summary className="cursor-pointer text-brand-ink hover:underline">View as table</summary>
            <table className="tnum mt-2 w-full">
              <thead className="text-left text-ink-3">
                <tr>
                  <th className="py-1 font-medium">Month</th>
                  <th className="py-1 text-right font-medium">MRR</th>
                  <th className="py-1 text-right font-medium">Active</th>
                </tr>
              </thead>
              <tbody>
                {window.map((p) => (
                  <tr key={p.month} className="border-t border-line">
                    <td className="py-1">{formatMonth(p.month)}</td>
                    <td className="py-1 text-right">{formatUsd(p.mrr)}</td>
                    <td className="py-1 text-right">{p.active}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </Panel>

        <Panel className="p-5">
          <h2 className="font-semibold">MRR by plan</h2>
          <p className="text-[13px] text-ink-3">{formatMonth(latest.month)} month end</p>
          <div className="mt-5 flex h-7 w-full gap-0.5" role="img" aria-label={planRows.map((r) => `${r.name} ${formatPercent(r.share, 0)}`).join(", ")}>
            {planRows.map((r) => (
              <div
                key={r.id}
                className="flex items-center rounded px-2 text-[12px] font-semibold text-white"
                style={{ width: `${r.share * 100}%`, background: PLAN_COLOR[r.id] }}
                title={`${r.name}: ${formatUsd(r.mrr)}`}
              >
                {r.share > 0.12 ? formatPercent(r.share, 0) : ""}
              </div>
            ))}
          </div>
          <table className="tnum mt-5 w-full text-[13px]">
            <thead className="text-left text-ink-3">
              <tr>
                <th className="pb-2 font-medium">Plan</th>
                <th className="pb-2 text-right font-medium">Customers</th>
                <th className="pb-2 text-right font-medium">MRR</th>
              </tr>
            </thead>
            <tbody>
              {planRows.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <td className="py-2">
                    <span className="flex items-center gap-2">
                      <span className="size-2.5 rounded-sm" style={{ background: PLAN_COLOR[r.id] }} aria-hidden="true" />
                      {r.name} <span className="text-ink-3">${CUSTOMER_PLANS[r.id].price}/mo</span>
                    </span>
                  </td>
                  <td className="py-2 text-right">{r.customers}</td>
                  <td className="py-2 text-right font-medium">{formatUsd(r.mrr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <Panel className="mt-6 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold">Customers gained and lost</h2>
            <p className="text-[13px] text-ink-3">New signups above the line, cancellations below</p>
          </div>
          <ul className="flex gap-4 text-[13px] text-ink-2">
            <li className="flex items-center gap-2">
              <span className="size-2.5 rounded-sm" style={{ background: "var(--div-pos)" }} aria-hidden="true" />
              New
            </li>
            <li className="flex items-center gap-2">
              <span className="size-2.5 rounded-sm" style={{ background: "var(--div-neg)" }} aria-hidden="true" />
              Churned
            </li>
          </ul>
        </div>
        <div className="mt-4">
          <MovementChart data={window.map((p) => ({ month: p.month, added: p.newCustomers, lost: -p.churnedCustomers }))} />
        </div>
        <details className="mt-3 text-[13px]">
          <summary className="cursor-pointer text-brand-ink hover:underline">View as table</summary>
          <table className="tnum mt-2 w-full">
            <thead className="text-left text-ink-3">
              <tr>
                <th className="py-1 font-medium">Month</th>
                <th className="py-1 text-right font-medium">New</th>
                <th className="py-1 text-right font-medium">Churned</th>
                <th className="py-1 text-right font-medium">Churn rate</th>
              </tr>
            </thead>
            <tbody>
              {window.map((p) => (
                <tr key={p.month} className="border-t border-line">
                  <td className="py-1">{formatMonth(p.month)}</td>
                  <td className="py-1 text-right">{p.newCustomers}</td>
                  <td className="py-1 text-right">{p.churnedCustomers}</td>
                  <td className="py-1 text-right">{formatPercent(p.churnRate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </Panel>
    </div>
  );
}
