import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  CircleAlert,
  CircleCheck,
  Receipt,
  UserMinus,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import { PlanBadge, StatusBadge } from "@/components/plan-badge";
import { Panel } from "@/components/page-header";
import { getCustomer, getDataset, lifetimeRevenue, toRow, type CustomerEvent, type EventType } from "@/lib/data";
import { formatDate, monthsBetween } from "@/lib/dates";
import { formatUsd } from "@/lib/format";
import { CUSTOMER_PLANS } from "@/lib/plans";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const customer = getCustomer((await params).id);
  return { title: customer ? customer.name : "Customer not found" };
}

const EVENT_STYLE: Record<EventType, { icon: LucideIcon; tone: string }> = {
  signup: { icon: UserPlus, tone: "text-brand-ink bg-brand-wash" },
  upgrade: { icon: ArrowUpRight, tone: "text-good bg-brand-wash" },
  downgrade: { icon: ArrowDownRight, tone: "text-ink-2 bg-sunk" },
  invoice_paid: { icon: Receipt, tone: "text-ink-3 bg-sunk" },
  payment_failed: { icon: CircleAlert, tone: "text-bad bg-warn-bg" },
  payment_recovered: { icon: CircleCheck, tone: "text-good bg-brand-wash" },
  churn: { icon: UserMinus, tone: "text-bad bg-sunk" },
};

function describe(e: CustomerEvent): { title: string; detail?: string } {
  const plan = CUSTOMER_PLANS[e.plan].name;
  switch (e.type) {
    case "signup":
      return { title: `Signed up on ${plan}`, detail: `${formatUsd(CUSTOMER_PLANS[e.plan].price)} a month` };
    case "upgrade":
      return { title: `Upgraded to ${plan}`, detail: `From ${CUSTOMER_PLANS[e.fromPlan!].name}` };
    case "downgrade":
      return { title: `Moved down to ${plan}`, detail: `From ${CUSTOMER_PLANS[e.fromPlan!].name}` };
    case "invoice_paid":
      return { title: `Invoice paid, ${formatUsd(e.amount ?? 0)}`, detail: `${plan} plan` };
    case "payment_failed":
      return { title: `Payment of ${formatUsd(e.amount ?? 0)} failed`, detail: "Card declined, retry scheduled" };
    case "payment_recovered":
      return { title: "Payment recovered on retry" };
    case "churn":
      return { title: "Subscription cancelled", detail: e.reason };
  }
}

function TimelineItem({ event }: { event: CustomerEvent }) {
  const { icon: Icon, tone } = EVENT_STYLE[event.type];
  const { title, detail } = describe(event);
  const quiet = event.type === "invoice_paid";
  return (
    <li className="relative flex gap-3 pb-5 last:pb-0">
      <span className={`relative z-10 grid size-7 shrink-0 place-items-center rounded-full ring-4 ring-surface ${tone}`}>
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0 pt-0.5">
        <p className={quiet ? "text-ink-2" : "font-medium"}>{title}</p>
        <p className="text-[13px] text-ink-3">
          <time dateTime={event.date}>{formatDate(event.date)}</time>
          {detail ? `. ${detail}` : ""}
        </p>
      </div>
    </li>
  );
}

export default async function CustomerPage({ params }: Params) {
  const customer = getCustomer((await params).id);
  if (!customer) notFound();
  const { asOf } = getDataset();
  const row = toRow(customer, asOf);
  const events = [...customer.events].reverse();
  const recent = events.slice(0, 12);
  const older = events.slice(12);
  const end = customer.churnDate ?? asOf;
  const months = Math.max(1, monthsBetween(customer.signupDate, end));

  const facts = [
    { label: "Current MRR", value: formatUsd(row.mrr) },
    { label: "Lifetime revenue", value: formatUsd(lifetimeRevenue(customer)) },
    { label: "Customer since", value: formatDate(customer.signupDate) },
    { label: row.status === "active" ? "Tenure" : "Tenure before leaving", value: `${months} month${months === 1 ? "" : "s"}` },
  ];

  return (
    <div>
      <Link href="/customers" className="inline-flex items-center gap-1.5 text-[13px] text-ink-2 hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" />
        All customers
      </Link>

      <div className="mt-4 mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="font-display text-[28px] leading-tight font-bold tracking-tight sm:text-[31px]" style={{ fontStretch: "85%" }}>
            {customer.name}
          </h1>
          <p className="truncate text-ink-2">
            {customer.company}, {customer.email}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <PlanBadge plan={row.plan} />
          <StatusBadge status={row.status} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div className="space-y-6">
          <Panel>
            <dl className="grid grid-cols-2">
              {facts.map((f, i) => (
                <div key={f.label} className={`px-5 py-4 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line" : ""}`}>
                  <dt className="text-[13px] text-ink-3">{f.label}</dt>
                  <dd className="mt-1 text-[18px] font-semibold">{f.value}</dd>
                </div>
              ))}
            </dl>
          </Panel>
          <Panel className="p-5">
            <h2 className="font-semibold">Plan history</h2>
            <ol className="mt-3 space-y-2 text-[14px]">
              {customer.planHistory.map((p) => (
                <li key={p.from} className="flex items-center justify-between gap-3">
                  <PlanBadge plan={p.plan} />
                  <span className="text-ink-3">from {formatDate(p.from)}</span>
                </li>
              ))}
              {customer.churnDate && (
                <li className="flex items-center justify-between gap-3 text-ink-2">
                  <span>Cancelled</span>
                  <span className="text-ink-3">{formatDate(customer.churnDate)}</span>
                </li>
              )}
            </ol>
            <p className="mt-4 text-[13px] text-ink-3">Country: {customer.country}. Customer ID {customer.id}.</p>
          </Panel>
        </div>

        <Panel className="p-5">
          <h2 className="font-semibold">Activity</h2>
          <p className="text-[13px] text-ink-3">{events.length} events, newest first</p>
          <ol className="relative mt-5 before:absolute before:top-2 before:bottom-2 before:left-[13px] before:w-px before:bg-line" aria-label="Activity timeline">
            {recent.map((e, i) => (
              <TimelineItem key={`${e.type}-${e.date}-${i}`} event={e} />
            ))}
          </ol>
          {older.length > 0 && (
            <details className="group mt-2">
              <summary className="cursor-pointer pl-10 text-[13px] text-brand-ink hover:underline">Show {older.length} earlier events</summary>
              <ol className="relative mt-5 before:absolute before:top-2 before:bottom-2 before:left-[13px] before:w-px before:bg-line">
                {older.map((e, i) => (
                  <TimelineItem key={`old-${e.type}-${e.date}-${i}`} event={e} />
                ))}
              </ol>
            </details>
          )}
        </Panel>
      </div>
    </div>
  );
}
