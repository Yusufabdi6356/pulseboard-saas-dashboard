import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MovementChart } from "@/components/charts/movement-chart";
import { MrrChart } from "@/components/charts/mrr-chart";
import { Sparkline } from "@/components/charts/sparkline";
import { ChangePill, ChangeText } from "@/components/kpi";
import { CardTitle, PageBand, PageBody, Panel } from "@/components/page-header";
import { Avatar, PLAN_COLOR, PLAN_WASH } from "@/components/plan-badge";
import { getCustomerRows, getDataset, getSeries } from "@/lib/data";
import { formatMonth } from "@/lib/dates";
import { formatInt, formatPercent, formatUsd } from "@/lib/format";
import { PERIODS, parsePeriod, summarizePeriod, type Kpi } from "@/lib/metrics";
import { CUSTOMER_PLANS, type CustomerPlanId } from "@/lib/plans";

export const metadata: Metadata = { title: "Overview" };

/** Largest plan first, as in the design. */
const PLAN_DISPLAY_ORDER: CustomerPlanId[] = ["scale", "growth", "starter"];

/** "Revenue is up 47% since May", built from the MRR KPI. */
function revenueHeadline(mrr: Kpi, latestMonth: string): string {
  if (mrr.change === null || mrr.comparedTo === null) return `Revenue is ${formatUsd(mrr.value)} a month`;
  const sameYear = mrr.comparedTo.slice(0, 4) === latestMonth.slice(0, 4);
  const since = formatMonth(mrr.comparedTo, !sameYear);
  const pct = Math.round(Math.abs(mrr.change) * 100);
  if (pct === 0) return `Revenue is flat since ${since}`;
  return `Revenue is ${mrr.change > 0 ? "up" : "down"} ${pct}% since ${since}`;
}

export default async function OverviewPage({ searchParams }: { searchParams: Promise<{ period?: string }> }) {
  const periodId = parsePeriod((await searchParams).period);
  const period = PERIODS.find((p) => p.id === periodId)!;
  const series = getSeries();
  const { asOf } = getDataset();
  const summary = summarizePeriod(series, period.months);
  const window = series.slice(-period.months);
  const latest = series[series.length - 1];

  const planRows = PLAN_DISPLAY_ORDER.map((id) => ({
    id,
    name: CUSTOMER_PLANS[id].name,
    price: CUSTOMER_PLANS[id].price,
    customers: latest.customersByPlan[id],
    mrr: latest.mrrByPlan[id],
    share: latest.mrr ? latest.mrrByPlan[id] / latest.mrr : 0,
  }));
  const totalNew = window.reduce((s, p) => s + p.newCustomers, 0);
  const totalLost = window.reduce((s, p) => s + p.churnedCustomers, 0);

  const allRows = getCustomerRows();
  const newest = [...allRows].sort((a, b) => b.signupDate.localeCompare(a.signupDate) || a.id.localeCompare(b.id)).slice(0, 4);

  const periodSwitch = (
    <nav aria-label="Reporting period" className="pb-glass grid grid-cols-4 rounded-full p-1 text-[13px] font-bold md:inline-grid">
      {PERIODS.map((p) => {
        const active = p.id === periodId;
        return (
          <Link
            key={p.id}
            href={`/overview?period=${p.id}`}
            scroll={false}
            aria-current={active ? "true" : undefined}
            aria-label={p.long}
            className={`grid min-h-11 min-w-[52px] place-items-center rounded-full px-3 transition-colors ${
              active ? "bg-white text-[#2f24b8]" : "text-white hover:bg-white/20"
            }`}
          >
            {p.label}
          </Link>
        );
      })}
    </nav>
  );

  // Phone: white cards hanging off the band. Wider: frosted glass on the band.
  const tile =
    "rounded-[20px] bg-surface p-4 text-ink shadow-[var(--card-shadow)] md:rounded-[24px] md:border md:border-white/35 md:bg-white/14 md:p-[22px] md:text-white md:shadow-none";
  const tileLabel = "text-[12px] font-bold text-ink-3 md:text-[14px] md:font-semibold md:text-white";
  const tileValue = "num mt-1.5 text-[26px] leading-tight font-semibold md:mt-2.5 md:text-[34px]";

  return (
    <div>
      <PageBand
        flush
        eyebrow={`Overview · Fernway, ${formatMonth(asOf.slice(0, 7))} month end`}
        title={revenueHeadline(summary.mrr, latest.month)}
        actions={periodSwitch}
      >
        <div className="mt-4 grid gap-3 md:mt-7 md:grid-cols-2 md:gap-4 lg:grid-cols-4">
          <div
            className="pb-glass flex min-w-0 flex-col justify-between gap-4 rounded-[24px] p-5 shadow-[0_20px_50px_-20px_rgba(20,10,60,0.6)] sm:flex-row sm:flex-wrap md:col-span-2 md:p-6"
            data-testid="kpi-mrr"
          >
            <div>
              <p className="text-[13px] font-semibold sm:text-[14px]">Monthly recurring revenue</p>
              <p className="num mt-2 text-[42px] leading-none font-semibold tracking-[-0.04em] sm:mt-2.5 sm:text-[52px]">
                {formatUsd(summary.mrr.value)}
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
                <ChangePill kpi={summary.mrr} />
                <span className="text-[13px] font-semibold">
                  {formatInt(totalNew)} joined · {formatInt(totalLost)} left
                </span>
              </p>
            </div>
            <Sparkline
              values={summary.mrr.trend}
              width={320}
              height={70}
              label={`MRR over the ${period.long.toLowerCase()}, from ${formatUsd(summary.mrr.trend[0])} to ${formatUsd(summary.mrr.value)}`}
              className="h-[70px] w-full sm:hidden"
            />
            <Sparkline
              values={summary.mrr.trend}
              label={`MRR over the ${period.long.toLowerCase()}, from ${formatUsd(summary.mrr.trend[0])} to ${formatUsd(summary.mrr.value)}`}
              className="hidden h-[100px] w-[240px] self-end sm:block"
            />
          </div>

          {/* On phones these two hang below the band as white cards. */}
          <div className="-mb-14 grid grid-cols-2 gap-3 md:col-span-2 md:mb-0 md:grid-cols-2 md:gap-4">
            <div className={tile}>
              <p className={tileLabel}>Active customers</p>
              <p className={tileValue}>{formatInt(summary.active.value)}</p>
              <ChangeText kpi={summary.active} className="mt-1 text-[12px] text-brand-ink md:mt-1.5 md:text-[13px] md:text-white" />
            </div>
            <div className={tile}>
              <p className={tileLabel}>Churn rate</p>
              <p className={tileValue}>{formatPercent(summary.churn.value)}</p>
              <ChangeText
                kpi={summary.churn}
                upIsGood={false}
                verdict
                className={`mt-1 text-[12px] md:mt-1.5 md:text-[13px] md:text-white ${
                  summary.churn.change !== null && summary.churn.change > 0.0005 ? "text-bad" : "text-good"
                }`}
              />
              <p className="mt-0.5 hidden text-[12px] font-medium md:block">Monthly average vs the {period.months} months before</p>
            </div>
          </div>
        </div>
      </PageBand>

      <PageBody className="mt-[68px] md:-mt-16">
        <div className="grid gap-3 md:grid-cols-[repeat(auto-fit,minmax(min(100%,360px),1fr))] md:gap-4">
          <Panel className="p-[18px] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <CardTitle sub="New signups above the line, cancellations below">Customers in and out</CardTitle>
              <ul className="flex gap-1.5 text-[12px] font-bold">
                <li className="rounded-full px-2.5 py-1" style={{ background: "var(--plan-scale-wash)", color: "var(--plan-scale-ink)" }}>
                  <span aria-hidden="true">● </span>New
                </li>
                <li className="rounded-full bg-bad-wash px-2.5 py-1 text-bad">
                  <span aria-hidden="true">● </span>Left
                </li>
              </ul>
            </div>
            <div className="mt-4">
              <MovementChart data={window.map((p) => ({ month: p.month, added: p.newCustomers, lost: -p.churnedCustomers }))} />
            </div>
            <details className="mt-2 text-[13px]">
              <summary className="inline-flex min-h-11 cursor-pointer items-center rounded-full font-bold text-brand-ink hover:underline">
                View as table
              </summary>
              <table className="tnum mt-1 w-full">
                <thead className="text-left text-ink-3">
                  <tr>
                    <th className="py-1.5 font-semibold">Month</th>
                    <th className="py-1.5 text-right font-semibold">New</th>
                    <th className="py-1.5 text-right font-semibold">Churned</th>
                    <th className="py-1.5 text-right font-semibold">Churn rate</th>
                  </tr>
                </thead>
                <tbody className="num">
                  {window.map((p) => (
                    <tr key={p.month} className="border-t border-line">
                      <td className="py-1.5 font-sans">{formatMonth(p.month)}</td>
                      <td className="py-1.5 text-right">{p.newCustomers}</td>
                      <td className="py-1.5 text-right">{p.churnedCustomers}</td>
                      <td className="py-1.5 text-right">{formatPercent(p.churnRate)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </details>
          </Panel>

          <Panel className="p-[18px] sm:p-6">
            <CardTitle sub={`${formatMonth(latest.month)} month end`}>Where the money comes from</CardTitle>
            <ul className="mt-4 grid gap-3 sm:mt-5 sm:gap-3.5">
              {planRows.map((r) => (
                <li key={r.id}>
                  <div className="flex justify-between gap-3 text-[13px] font-bold sm:text-[14px]">
                    <span>
                      {r.name}
                      <span className="hidden sm:inline"> · ${r.price}/mo</span> · <span className="num font-semibold">{r.customers}</span>
                      <span className="sr-only"> customers, {formatPercent(r.share, 0)} of MRR</span>
                    </span>
                    <span className="num font-semibold">{formatUsd(r.mrr)}</span>
                  </div>
                  <div className="mt-1.5 h-3 rounded-full sm:mt-2 sm:h-3.5" style={{ background: PLAN_WASH[r.id] }} aria-hidden="true">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${(r.share * 100).toFixed(1)}%`, background: PLAN_COLOR[r.id] }}
                    />
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-5 text-[13px] text-ink-3">
              <span>ARPU</span> <strong className="num font-semibold text-ink">{formatUsd(summary.arpu.value, true)}</strong> per active
              customer
            </p>
            <ChangeText kpi={summary.arpu} className="mt-0.5 text-[12px] text-ink-3" />
          </Panel>
        </div>

        <Panel className="mt-3 p-[18px] sm:p-6 md:mt-4">
          <CardTitle sub={`Month-end MRR, ${period.long.toLowerCase()}`}>MRR by month</CardTitle>
          <div className="mt-4">
            <MrrChart data={window.map((p) => ({ month: p.month, mrr: p.mrr }))} />
          </div>
          <details className="mt-2 text-[13px]">
            <summary className="inline-flex min-h-11 cursor-pointer items-center rounded-full font-bold text-brand-ink hover:underline">
              View as table
            </summary>
            <table className="tnum mt-1 w-full">
              <thead className="text-left text-ink-3">
                <tr>
                  <th className="py-1.5 font-semibold">Month</th>
                  <th className="py-1.5 text-right font-semibold">MRR</th>
                  <th className="py-1.5 text-right font-semibold">Active</th>
                </tr>
              </thead>
              <tbody className="num">
                {window.map((p) => (
                  <tr key={p.month} className="border-t border-line">
                    <td className="py-1.5 font-sans">{formatMonth(p.month)}</td>
                    <td className="py-1.5 text-right">{formatUsd(p.mrr)}</td>
                    <td className="py-1.5 text-right">{p.active}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </Panel>

        <Panel className="mt-3 overflow-hidden md:mt-4">
          <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] pt-2 sm:px-6 sm:pt-3">
            <CardTitle>Newest customers</CardTitle>
            <Link
              href="/customers?sort=signupDate&dir=desc"
              className="inline-flex min-h-11 items-center gap-1 rounded-full font-bold text-brand-ink hover:underline"
            >
              See all {formatInt(allRows.length)}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <table className="mt-1 w-full text-[14px]">
            <thead className="sr-only">
              <tr>
                <th scope="col">Customer</th>
                <th scope="col">Plan</th>
                <th scope="col">Status</th>
                <th scope="col">MRR</th>
              </tr>
            </thead>
            <tbody>
              {newest.map((r) => (
                <tr key={r.id} className="relative border-t border-line transition-colors hover:bg-sunk">
                  <td className="py-3 pl-[18px] sm:px-6 sm:py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar text={r.company} plan={r.plan} />
                      <div className="min-w-0">
                        <Link
                          href={`/customers/${r.id}`}
                          className="block truncate font-bold after:absolute after:inset-0 after:content-[''] hover:underline"
                        >
                          {r.company}
                        </Link>
                        <p className="truncate text-[12px] text-ink-3 sm:hidden">
                          {CUSTOMER_PLANS[r.plan].name} · {r.status === "active" ? "Active" : "Churned"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-6 py-3.5 sm:table-cell">{CUSTOMER_PLANS[r.plan].name}</td>
                  <td className="hidden px-6 py-3.5 sm:table-cell">
                    <span
                      className={`rounded-full px-2.5 py-1 text-[12px] font-extrabold ${
                        r.status === "active" ? "bg-good-wash text-good" : "bg-sunk text-ink-2"
                      }`}
                    >
                      {r.status === "active" ? "Active" : "Churned"}
                    </span>
                  </td>
                  <td className="num py-3 pr-[18px] text-right sm:px-6 sm:py-3.5">{formatUsd(r.mrr)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <p className="mt-4 text-[13px] text-ink-3">Fernway is a fictional booking-software company. All data is sample data.</p>
      </PageBody>
    </div>
  );
}
