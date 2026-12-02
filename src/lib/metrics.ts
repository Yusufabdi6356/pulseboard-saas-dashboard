import { CUSTOMER_PLAN_PRICES, type CustomerPlanId } from "@/lib/plans";
import { addMonthsToKey, monthEnd, type IsoDate, type MonthKey } from "@/lib/dates";

/**
 * Metric definitions used everywhere in the app (and pinned by unit tests).
 *
 * - A customer is ACTIVE at date D when they signed up on or before D and had
 *   not churned yet: churnDate is null or later than D.
 * - MRR at D is the sum of the monthly plan price of every active customer,
 *   using the plan in effect on D.
 * - Churn rate for (start, end] is the number of customers whose churnDate
 *   falls in that window divided by the customers active at `start`.
 *   (Logo churn. Customers who join inside the window are not in the base.)
 * - ARPU is MRR divided by active customers, 0 when there are none.
 */

export interface MetricCustomer {
  signupDate: IsoDate;
  churnDate: IsoDate | null;
  planHistory: { plan: CustomerPlanId; from: IsoDate }[];
}

export type PriceTable = Record<CustomerPlanId, number>;

export function isActiveAt(customer: MetricCustomer, date: IsoDate): boolean {
  if (customer.signupDate > date) return false;
  return customer.churnDate === null || customer.churnDate > date;
}

/** The plan in effect on `date`, ignoring whether the customer is active. */
export function planAt(customer: MetricCustomer, date: IsoDate): CustomerPlanId | null {
  let current: CustomerPlanId | null = null;
  for (const period of customer.planHistory) {
    if (period.from <= date) current = period.plan;
    else break;
  }
  return current;
}

export function customerMrrAt(
  customer: MetricCustomer,
  date: IsoDate,
  prices: PriceTable = CUSTOMER_PLAN_PRICES,
): number {
  if (!isActiveAt(customer, date)) return 0;
  const plan = planAt(customer, date);
  return plan ? prices[plan] : 0;
}

export function mrrAt(
  customers: readonly MetricCustomer[],
  date: IsoDate,
  prices: PriceTable = CUSTOMER_PLAN_PRICES,
): number {
  let total = 0;
  for (const c of customers) total += customerMrrAt(c, date, prices);
  return total;
}

export function activeCustomersAt(customers: readonly MetricCustomer[], date: IsoDate): number {
  let count = 0;
  for (const c of customers) if (isActiveAt(c, date)) count++;
  return count;
}

export function churnedBetween(customers: readonly MetricCustomer[], start: IsoDate, end: IsoDate): number {
  let count = 0;
  for (const c of customers) {
    if (c.churnDate !== null && c.churnDate > start && c.churnDate <= end) count++;
  }
  return count;
}

export function newCustomersBetween(customers: readonly MetricCustomer[], start: IsoDate, end: IsoDate): number {
  let count = 0;
  for (const c of customers) if (c.signupDate > start && c.signupDate <= end) count++;
  return count;
}

/** Logo churn rate for the window (start, end], as a fraction (0.031 = 3.1%). */
export function churnRate(customers: readonly MetricCustomer[], start: IsoDate, end: IsoDate): number {
  const base = activeCustomersAt(customers, start);
  if (base === 0) return 0;
  return churnedBetween(customers, start, end) / base;
}

export function arpu(mrr: number, activeCustomers: number): number {
  if (activeCustomers <= 0) return 0;
  return mrr / activeCustomers;
}

export function percentChange(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return (current - previous) / previous;
}

export interface MonthPoint {
  month: MonthKey;
  /** MRR on the last day of the month. */
  mrr: number;
  active: number;
  arpu: number;
  newCustomers: number;
  churnedCustomers: number;
  /** Churned this month / active at the end of last month. */
  churnRate: number;
  mrrByPlan: Record<CustomerPlanId, number>;
  customersByPlan: Record<CustomerPlanId, number>;
}

/**
 * One point per month. `months` must be consecutive; the month before the
 * first one is used as the opening base for churn.
 */
export function monthlySeries(
  customers: readonly MetricCustomer[],
  months: readonly MonthKey[],
  prices: PriceTable = CUSTOMER_PLAN_PRICES,
): MonthPoint[] {
  return months.map((month) => {
    const end = monthEnd(month);
    const prevEnd = monthEnd(addMonthsToKey(month, -1));
    const mrrByPlan: Record<CustomerPlanId, number> = { starter: 0, growth: 0, scale: 0 };
    const customersByPlan: Record<CustomerPlanId, number> = { starter: 0, growth: 0, scale: 0 };
    let mrr = 0;
    let active = 0;
    for (const c of customers) {
      if (!isActiveAt(c, end)) continue;
      const plan = planAt(c, end);
      if (!plan) continue;
      active++;
      mrr += prices[plan];
      mrrByPlan[plan] += prices[plan];
      customersByPlan[plan] += 1;
    }
    return {
      month,
      mrr,
      active,
      arpu: arpu(mrr, active),
      newCustomers: newCustomersBetween(customers, prevEnd, end),
      churnedCustomers: churnedBetween(customers, prevEnd, end),
      churnRate: churnRate(customers, prevEnd, end),
      mrrByPlan,
      customersByPlan,
    };
  });
}

export function averageChurnRate(points: readonly MonthPoint[]): number {
  if (points.length === 0) return 0;
  return points.reduce((sum, p) => sum + p.churnRate, 0) / points.length;
}

export const PERIODS = [
  { id: "3m", label: "3M", months: 3, long: "Last 3 months" },
  { id: "6m", label: "6M", months: 6, long: "Last 6 months" },
  { id: "12m", label: "12M", months: 12, long: "Last 12 months" },
  { id: "18m", label: "18M", months: 18, long: "Last 18 months" },
] as const;

export type PeriodId = (typeof PERIODS)[number]["id"];

export function parsePeriod(value: unknown): PeriodId {
  return PERIODS.some((p) => p.id === value) ? (value as PeriodId) : "6m";
}

export interface Kpi {
  value: number;
  /** Fractional change, or null when there is nothing to compare against. */
  change: number | null;
  /** Month the comparison is made against. */
  comparedTo: MonthKey | null;
  trend: number[];
}

export interface PeriodSummary {
  months: number;
  mrr: Kpi;
  active: Kpi;
  arpu: Kpi;
  /** Average monthly churn across the period; compared with the period before it. */
  churn: Kpi;
}

/**
 * KPI values for the last `months` months of `series`.
 * `series` should start one month before the reporting window so the
 * longest period still has an opening value to compare against.
 */
export function summarizePeriod(series: readonly MonthPoint[], months: number): PeriodSummary {
  const last = series[series.length - 1];
  const openingIndex = series.length - 1 - months;
  const opening = openingIndex >= 0 ? series[openingIndex] : null;
  const window = series.slice(Math.max(0, series.length - months));
  const priorWindow = openingIndex + 1 - months >= 0 ? series.slice(openingIndex + 1 - months, openingIndex + 1) : null;

  const pointKpi = (pick: (p: MonthPoint) => number): Kpi => ({
    value: pick(last),
    change: opening ? percentChange(pick(last), pick(opening)) : null,
    comparedTo: opening ? opening.month : null,
    trend: window.map(pick),
  });

  const churnNow = averageChurnRate(window);
  const churnBefore = priorWindow ? averageChurnRate(priorWindow) : null;

  return {
    months,
    mrr: pointKpi((p) => p.mrr),
    active: pointKpi((p) => p.active),
    arpu: pointKpi((p) => p.arpu),
    churn: {
      value: churnNow,
      change: churnBefore === null ? null : percentChange(churnNow, churnBefore),
      comparedTo: priorWindow ? priorWindow[0].month : null,
      trend: window.map((p) => p.churnRate),
    },
  };
}
