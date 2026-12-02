import { addMonthsToKey, monthRange } from "@/lib/dates";
import { customerMrrAt, monthlySeries, planAt, type MonthPoint } from "@/lib/metrics";
import type { CustomerPlanId } from "@/lib/plans";
import { generateDataset, type Customer, type Dataset } from "./generate";

export type { Customer, CustomerEvent, Dataset, EventType } from "./generate";

let cached: { dataset: Dataset; series: MonthPoint[]; byId: Map<string, Customer> } | null = null;

/** The demo dataset, generated once per server process and kept in memory. */
function load() {
  if (!cached) {
    const dataset = generateDataset();
    // Start one month early so every period has an opening value.
    const months = monthRange(addMonthsToKey(dataset.months[0], -1), dataset.months[dataset.months.length - 1]);
    cached = {
      dataset,
      series: monthlySeries(dataset.customers, months),
      byId: new Map(dataset.customers.map((c) => [c.id, c])),
    };
  }
  return cached;
}

export function getDataset(): Dataset {
  return load().dataset;
}

/** Monthly metrics, one month before the reporting window through the as-of month. */
export function getSeries(): MonthPoint[] {
  return load().series;
}

export function getCustomer(id: string): Customer | undefined {
  return load().byId.get(id);
}

export interface CustomerRow {
  id: string;
  name: string;
  company: string;
  email: string;
  country: string;
  plan: CustomerPlanId;
  status: "active" | "churned";
  mrr: number;
  signupDate: string;
}

export function toRow(customer: Customer, asOf: string): CustomerRow {
  const active = customer.churnDate === null || customer.churnDate > asOf;
  const plan = planAt(customer, asOf) ?? customer.planHistory[0].plan;
  return {
    id: customer.id,
    name: customer.name,
    company: customer.company,
    email: customer.email,
    country: customer.country,
    plan,
    status: active ? "active" : "churned",
    mrr: customerMrrAt(customer, asOf),
    signupDate: customer.signupDate,
  };
}

export function getCustomerRows(): CustomerRow[] {
  const { dataset } = load();
  return dataset.customers.map((c) => toRow(c, dataset.asOf));
}

export function lifetimeRevenue(customer: Customer): number {
  return customer.events.reduce((sum, e) => (e.type === "invoice_paid" ? sum + (e.amount ?? 0) : sum), 0);
}
