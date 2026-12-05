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
import { CardTitle, PageBand, PageBody, Panel, PILL_GLASS } from "@/components/page-header";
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
  upgrade: { icon: ArrowUpRight, tone: "text-good bg-good-wash" },
  downgrade: { icon: ArrowDownRight, tone: "text-ink-2 bg-sunk" },
  invoice_paid: { icon: Receipt, tone: "text-ink-3 bg-sunk" },
  payment_failed: { icon: CircleAlert, tone: "text-bad bg-bad-wash" },
  payment_recovered: { icon: CircleCheck, tone: "text-good bg-good-wash" },
  churn: { icon: UserMinus, tone: "text-bad bg-bad-wash" },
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
      <span className={`relative z-10 grid size-8 shrink-0 place-items-center rounded-xl ring-4 ring-surface ${tone}`}>
        <Icon className="size-3.5" aria-hidden="true" />
      </span>
      <div className="min-w-0 pt-1">
        <p className={quiet ? "text-ink-2" : "font-bold"}>{title}</p>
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
    { label: "Current MRR", value: formatUsd(row.mrr), mono: true },
    { label: "Lifetime revenue", value: formatUsd(lifetimeRevenue(customer)), mono: true },
    { label: "Customer since", value: formatDate(customer.signupDate), mono: false },
    {
      label: row.status === "active" ? "Tenure" : "Tenure before leaving",
      value: `${months} month${months === 1 ? "" : "s"}`,
      mono: false,
    },
  ];

  return (
    <div>
      <PageBand
        lead={
          <Link href="/customers" className={`${PILL_GLASS} text-[13px]`}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            All customers
          </Link>
        }
        title={customer.name}
        description={
          <>
            {customer.company}, {customer.email}
          </>
        }
        actions={
          <div className="pb-glass inline-flex min-h-11 items-center gap-3 rounded-full px-4 py-1.5">
            <PlanBadge plan={row.plan} />
            <StatusBadge status={row.status} />
          </div>
        }
      >
        <dl className="mt-6 grid grid-cols-2 gap-3 md:mt-7 md:grid-cols-4 md:gap-4">
          {facts.map((f) => (
            <div key={f.label} className="pb-glass rounded-[20px] p-4 md:rounded-[24px] md:p-5">
              <dt className="text-[13px] font-semibold">{f.label}</dt>
              <dd className={`mt-1.5 text-[18px] leading-tight font-semibold md:text-[24px] ${f.mono ? "num" : ""}`}>{f.value}</dd>
            </div>
          ))}
        </dl>
      </PageBand>

      <PageBody>
        <div className="grid gap-3 md:gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:items-start">
          <Panel className="p-[18px] sm:p-6">
            <CardTitle>Plan history</CardTitle>
            <ol className="mt-4 space-y-2.5 text-[14px]">
              {customer.planHistory.map((p) => (
                <li key={p.from} className="flex items-center justify-between gap-3">
                  <PlanBadge plan={p.plan} />
                  <span className="text-ink-3">from {formatDate(p.from)}</span>
                </li>
              ))}
              {customer.churnDate && (
                <li className="flex items-center justify-between gap-3 font-semibold text-ink-2">
                  <span>Cancelled</span>
                  <span className="font-normal text-ink-3">{formatDate(customer.churnDate)}</span>
                </li>
              )}
            </ol>
            <p className="mt-5 text-[13px] text-ink-3">
              Country: {customer.country}. Customer ID <span className="num">{customer.id}</span>.
            </p>
          </Panel>

          <Panel className="p-[18px] sm:p-6">
            <CardTitle sub={`${events.length} events, newest first`}>Activity</CardTitle>
            <ol
              className="relative mt-5 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-0.5 before:rounded-full before:bg-line"
              aria-label="Activity timeline"
            >
              {recent.map((e, i) => (
                <TimelineItem key={`${e.type}-${e.date}-${i}`} event={e} />
              ))}
            </ol>
            {older.length > 0 && (
              <details className="group mt-2">
                <summary className="inline-flex min-h-11 cursor-pointer items-center rounded-full pl-11 text-[13px] font-bold text-brand-ink hover:underline">
                  Show {older.length} earlier events
                </summary>
                <ol className="relative mt-4 before:absolute before:top-2 before:bottom-2 before:left-[15px] before:w-0.5 before:rounded-full before:bg-line">
                  {older.map((e, i) => (
                    <TimelineItem key={`old-${e.type}-${e.date}-${i}`} event={e} />
                  ))}
                </ol>
              </details>
            )}
          </Panel>
        </div>
      </PageBody>
    </div>
  );
}
