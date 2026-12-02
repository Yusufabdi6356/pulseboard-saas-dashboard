import {
  CUSTOMER_PLAN_PRICES,
  CUSTOMER_PLANS,
  type CustomerPlanId,
} from "@/lib/plans";
import {
  addDays,
  addMonthsClamped,
  addMonthsToKey,
  monthEnd,
  monthRange,
  type IsoDate,
  type MonthKey,
} from "@/lib/dates";
import { COMPANY_FIRST, COMPANY_SECOND, COUNTRIES, FIRST_NAMES, LAST_NAMES } from "./names";
import { mulberry32, pick, randInt, weighted, type Rng } from "./prng";

export type EventType =
  | "signup"
  | "upgrade"
  | "downgrade"
  | "invoice_paid"
  | "payment_failed"
  | "payment_recovered"
  | "churn";

export interface CustomerEvent {
  type: EventType;
  date: IsoDate;
  plan: CustomerPlanId;
  /** Dollars, for invoices and failed payments. */
  amount?: number;
  /** For plan changes: the plan before the change. */
  fromPlan?: CustomerPlanId;
  /** For churn: why the subscription ended. */
  reason?: string;
}

export interface PlanPeriod {
  plan: CustomerPlanId;
  /** First day this plan is in effect. */
  from: IsoDate;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  country: string;
  signupDate: IsoDate;
  /** Date the subscription ended, or null if still active. */
  churnDate: IsoDate | null;
  planHistory: PlanPeriod[];
  events: CustomerEvent[];
}

export interface Dataset {
  seed: number;
  asOf: IsoDate;
  /** Month keys shown in the dashboard, oldest first (18 months). */
  months: MonthKey[];
  customers: Customer[];
}

export const DEFAULT_SEED = 20260;
/** The last day of data. Fixed so the demo never drifts with the calendar. */
export const AS_OF_MONTH: MonthKey = "2026-11";
export const REPORTING_MONTHS = 18;
export const TOTAL_CUSTOMERS = 500;
/** Customers who signed up in the 12 months before the reporting window. */
const EARLY_CUSTOMERS = 130;

const MONTHLY_CHURN: Record<CustomerPlanId, number> = { starter: 0.04, growth: 0.022, scale: 0.012 };
const UPGRADE_CHANCE = 0.025;
const DOWNGRADE_CHANCE = 0.008;
const PAYMENT_FAILURE_CHANCE = 0.025;
const RECOVERY_CHANCE = 0.75;

const CHURN_REASONS = [
  "Switched to a competitor",
  "Business closed",
  "Too expensive for current volume",
  "Moved bookings back to phone and paper",
  "Missing a calendar integration they needed",
  "No reason given",
];

function slug(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

function randomDateInMonth(rng: Rng, key: MonthKey, maxIso: IsoDate): IsoDate {
  const last = Number(monthEnd(key).slice(8, 10));
  const day = randInt(rng, 1, last);
  const iso = `${key}-${String(day).padStart(2, "0")}`;
  return iso > maxIso ? maxIso : iso;
}

function pickPlan(rng: Rng): CustomerPlanId {
  return weighted(rng, { starter: 52, growth: 35, scale: 13 });
}

function pickCountry(rng: Rng): string {
  const weights = Object.fromEntries(COUNTRIES.map((c) => [c.code, c.weight])) as Record<string, number>;
  return weighted(rng, weights);
}

/**
 * Builds the whole dataset from a seed. Pure: no I/O, no Date.now().
 *
 * Shape: 130 customers who joined in the year before the reporting window,
 * then 370 more who join across the 18 reporting months at a gently rising
 * rate. Each customer is simulated month by month: renewals produce invoices,
 * and each renewal can bring an upgrade, a downgrade, a failed payment or a
 * cancellation, with odds that depend on the plan.
 */
export function generateDataset(seed: number = DEFAULT_SEED): Dataset {
  const rng = mulberry32(seed);
  const asOf = monthEnd(AS_OF_MONTH);
  const firstReportingMonth = addMonthsToKey(AS_OF_MONTH, -(REPORTING_MONTHS - 1));
  const months = monthRange(firstReportingMonth, AS_OF_MONTH);

  // Decide every signup date first.
  const signupDates: IsoDate[] = [];
  const earlyMonths = monthRange(addMonthsToKey(firstReportingMonth, -12), addMonthsToKey(firstReportingMonth, -1));
  for (let i = 0; i < EARLY_CUSTOMERS; i++) {
    signupDates.push(randomDateInMonth(rng, pick(rng, earlyMonths), asOf));
  }
  const windowCustomers = TOTAL_CUSTOMERS - EARLY_CUSTOMERS;
  // Signups grow through the window: month i gets weight (10 + i), give or take 25%.
  const monthWeights = months.map((_, i) => (10 + i) * (0.75 + rng() * 0.5));
  const weightTotal = monthWeights.reduce((a, b) => a + b, 0);
  const perMonth = monthWeights.map((w) => Math.floor((w / weightTotal) * windowCustomers));
  let remainder = windowCustomers - perMonth.reduce((a, b) => a + b, 0);
  for (let i = perMonth.length - 1; remainder > 0; i--, remainder--) perMonth[i] += 1;
  months.forEach((key, i) => {
    for (let n = 0; n < perMonth[i]; n++) signupDates.push(randomDateInMonth(rng, key, asOf));
  });
  signupDates.sort();

  const usedEmails = new Set<string>();
  const customers: Customer[] = signupDates.map((signupDate, index) => {
    const first = pick(rng, FIRST_NAMES);
    const last = pick(rng, LAST_NAMES);
    const company = `${pick(rng, COMPANY_FIRST)} ${pick(rng, COMPANY_SECOND)}`;
    let email = `${slug(first)}@${slug(company)}.example`;
    if (usedEmails.has(email)) email = `${slug(first)}.${slug(last)}@${slug(company)}.example`;
    if (usedEmails.has(email)) email = `${slug(first)}.${slug(last)}${index}@${slug(company)}.example`;
    usedEmails.add(email);

    return simulateCustomer(rng, {
      id: `cus_${String(index + 1).padStart(4, "0")}`,
      name: `${first} ${last}`,
      email,
      company,
      country: pickCountry(rng),
      signupDate,
      asOf,
    });
  });

  return { seed, asOf, months, customers };
}

interface CustomerSeed {
  id: string;
  name: string;
  email: string;
  company: string;
  country: string;
  signupDate: IsoDate;
  asOf: IsoDate;
}

function simulateCustomer(rng: Rng, seed: CustomerSeed): Customer {
  let plan = pickPlan(rng);
  const events: CustomerEvent[] = [];
  const planHistory: PlanPeriod[] = [{ plan, from: seed.signupDate }];
  let churnDate: IsoDate | null = null;

  events.push({ type: "signup", date: seed.signupDate, plan });
  events.push({ type: "invoice_paid", date: seed.signupDate, plan, amount: CUSTOMER_PLAN_PRICES[plan] });

  for (let k = 1; ; k++) {
    const renewal = addMonthsClamped(seed.signupDate, k);
    if (renewal > seed.asOf) break;

    // Cancellation takes effect at the renewal date.
    if (rng() < MONTHLY_CHURN[plan]) {
      churnDate = renewal;
      events.push({ type: "churn", date: renewal, plan, reason: pick(rng, CHURN_REASONS) });
      break;
    }

    // Plan changes take effect at renewal, so the invoice uses the new price.
    const roll = rng();
    if (roll < UPGRADE_CHANCE && plan !== "scale") {
      const fromPlan = plan;
      plan = plan === "starter" ? "growth" : "scale";
      planHistory.push({ plan, from: renewal });
      events.push({ type: "upgrade", date: renewal, plan, fromPlan });
    } else if (roll < UPGRADE_CHANCE + DOWNGRADE_CHANCE && plan !== "starter") {
      const fromPlan = plan;
      plan = plan === "scale" ? "growth" : "starter";
      planHistory.push({ plan, from: renewal });
      events.push({ type: "downgrade", date: renewal, plan, fromPlan });
    }

    const amount = CUSTOMER_PLAN_PRICES[plan];
    if (rng() < PAYMENT_FAILURE_CHANCE) {
      events.push({ type: "payment_failed", date: renewal, plan, amount });
      const retry = addDays(renewal, randInt(rng, 2, 6));
      if (rng() < RECOVERY_CHANCE && retry <= seed.asOf) {
        events.push({ type: "payment_recovered", date: retry, plan, amount });
        events.push({ type: "invoice_paid", date: retry, plan, amount });
      } else {
        // Involuntary churn: the card never went through.
        churnDate = retry > seed.asOf ? seed.asOf : retry;
        events.push({ type: "churn", date: churnDate, plan, reason: "Payment failed and was not recovered" });
        break;
      }
    } else {
      events.push({ type: "invoice_paid", date: renewal, plan, amount });
    }
  }

  return {
    id: seed.id,
    name: seed.name,
    email: seed.email,
    company: seed.company,
    country: seed.country,
    signupDate: seed.signupDate,
    churnDate,
    planHistory,
    events,
  };
}

export function planName(plan: CustomerPlanId): string {
  return CUSTOMER_PLANS[plan].name;
}
