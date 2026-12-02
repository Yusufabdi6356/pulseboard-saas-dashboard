import { describe, expect, it } from "vitest";
import {
  activeCustomersAt,
  arpu,
  averageChurnRate,
  churnRate,
  isActiveAt,
  monthlySeries,
  mrrAt,
  percentChange,
  planAt,
  summarizePeriod,
  type MetricCustomer,
} from "@/lib/metrics";

// Prices: starter 29, growth 79, scale 249 (see src/lib/plans.ts).
const c1: MetricCustomer = { signupDate: "2026-01-10", churnDate: null, planHistory: [{ plan: "starter", from: "2026-01-10" }] };
const c2: MetricCustomer = {
  signupDate: "2026-01-15",
  churnDate: null,
  planHistory: [
    { plan: "growth", from: "2026-01-15" },
    { plan: "scale", from: "2026-03-15" },
  ],
};
const c3: MetricCustomer = { signupDate: "2025-12-05", churnDate: "2026-02-05", planHistory: [{ plan: "starter", from: "2025-12-05" }] };
const c4: MetricCustomer = { signupDate: "2026-02-20", churnDate: "2026-03-20", planHistory: [{ plan: "scale", from: "2026-02-20" }] };
const c5: MetricCustomer = { signupDate: "2026-04-02", churnDate: null, planHistory: [{ plan: "growth", from: "2026-04-02" }] };
const customers = [c1, c2, c3, c4, c5];

describe("active customers", () => {
  it("counts a customer from their signup day", () => {
    expect(isActiveAt(c1, "2026-01-09")).toBe(false);
    expect(isActiveAt(c1, "2026-01-10")).toBe(true);
  });

  it("stops counting a customer on their churn day", () => {
    expect(isActiveAt(c3, "2026-02-04")).toBe(true);
    expect(isActiveAt(c3, "2026-02-05")).toBe(false);
  });

  it("counts actives at month end", () => {
    expect(activeCustomersAt(customers, "2026-01-31")).toBe(3);
    expect(activeCustomersAt(customers, "2026-02-28")).toBe(3);
    expect(activeCustomersAt(customers, "2026-03-31")).toBe(2);
  });
});

describe("MRR", () => {
  it("uses the plan in effect on the date", () => {
    expect(planAt(c2, "2026-03-14")).toBe("growth");
    expect(planAt(c2, "2026-03-15")).toBe("scale");
    expect(planAt(c2, "2026-01-01")).toBeNull();
  });

  it("sums the monthly price of active customers only", () => {
    expect(mrrAt(customers, "2026-01-31")).toBe(29 + 79 + 29);
    expect(mrrAt(customers, "2026-02-28")).toBe(29 + 79 + 249);
    expect(mrrAt(customers, "2026-03-31")).toBe(29 + 249);
  });

  it("is zero before anyone signs up", () => {
    expect(mrrAt(customers, "2025-01-01")).toBe(0);
    expect(mrrAt([], "2026-01-31")).toBe(0);
  });

  it("accepts a custom price table", () => {
    expect(mrrAt([c1, c2], "2026-01-31", { starter: 10, growth: 20, scale: 30 })).toBe(30);
  });
});

describe("churn rate", () => {
  it("divides churned customers by customers active at the start", () => {
    expect(churnRate(customers, "2026-01-31", "2026-02-28")).toBeCloseTo(1 / 3, 10);
    expect(churnRate(customers, "2026-02-28", "2026-03-31")).toBeCloseTo(1 / 3, 10);
  });

  it("does not let new signups inflate the base", () => {
    // c4 joins in Feb; the Feb base stays at 3, so the rate is 1/3, not 1/4.
    expect(churnRate(customers, "2026-01-31", "2026-02-28")).not.toBeCloseTo(1 / 4, 5);
  });

  it("is zero when the starting base is empty", () => {
    expect(churnRate(customers, "2025-01-01", "2025-02-01")).toBe(0);
  });

  it("is zero in a month with no cancellations", () => {
    expect(churnRate(customers, "2026-03-31", "2026-04-30")).toBe(0);
  });
});

describe("ARPU", () => {
  it("divides MRR by active customers", () => {
    expect(arpu(137, 3)).toBeCloseTo(45.6667, 3);
  });

  it("is zero with no customers instead of NaN or Infinity", () => {
    expect(arpu(0, 0)).toBe(0);
    expect(arpu(500, 0)).toBe(0);
  });
});

describe("monthly series and period summary", () => {
  const series = monthlySeries(customers, ["2025-12", "2026-01", "2026-02", "2026-03"]);

  it("builds one point per month", () => {
    expect(series.map((p) => p.mrr)).toEqual([29, 137, 357, 278]);
    expect(series.map((p) => p.active)).toEqual([1, 3, 3, 2]);
    expect(series.map((p) => p.newCustomers)).toEqual([1, 2, 1, 0]);
    expect(series.map((p) => p.churnedCustomers)).toEqual([0, 0, 1, 1]);
    expect(series[2].churnRate).toBeCloseTo(1 / 3, 10);
    expect(series[1].arpu).toBeCloseTo(137 / 3, 10);
    expect(series[3].mrrByPlan).toEqual({ starter: 29, growth: 0, scale: 249 });
  });

  it("compares point metrics with the month before the period", () => {
    const summary = summarizePeriod(series, 2);
    expect(summary.mrr.value).toBe(278);
    expect(summary.mrr.comparedTo).toBe("2026-01");
    expect(summary.mrr.change).toBeCloseTo((278 - 137) / 137, 10);
    expect(summary.active.change).toBeCloseTo((2 - 3) / 3, 10);
    expect(summary.mrr.trend).toEqual([357, 278]);
  });

  it("averages monthly churn over the period", () => {
    const summary = summarizePeriod(series, 2);
    expect(summary.churn.value).toBeCloseTo(1 / 3, 10);
    // The two months before had 0% churn, so a % change would be meaningless.
    expect(summary.churn.change).toBeNull();
    expect(averageChurnRate([])).toBe(0);
  });

  it("reports no comparison when the period reaches past the data", () => {
    const summary = summarizePeriod(series, 4);
    expect(summary.mrr.change).toBeNull();
    expect(summary.mrr.comparedTo).toBeNull();
  });

  it("computes percent change safely", () => {
    expect(percentChange(110, 100)).toBeCloseTo(0.1, 10);
    expect(percentChange(5, 0)).toBeNull();
  });
});
