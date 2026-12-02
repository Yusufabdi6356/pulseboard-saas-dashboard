import { describe, expect, it } from "vitest";
import { generateDataset } from "@/lib/data/generate";
import { getCustomerRows, getDataset, getSeries } from "@/lib/data";
import { mrrAt, planAt } from "@/lib/metrics";
import { CUSTOMER_PLAN_PRICES } from "@/lib/plans";

describe("seeded demo data", () => {
  it("is identical for the same seed", () => {
    expect(generateDataset(42)).toEqual(generateDataset(42));
  });

  it("changes with the seed", () => {
    expect(generateDataset(42).customers[0]).not.toEqual(generateDataset(43).customers[0]);
  });

  const data = getDataset();

  it("has 500 customers across 18 reporting months", () => {
    expect(data.customers).toHaveLength(500);
    expect(data.months).toHaveLength(18);
    expect(data.months[0]).toBe("2025-06");
    expect(data.months[17]).toBe("2026-11");
    expect(data.asOf).toBe("2026-11-30");
  });

  it("has unique ids and emails on reserved example domains", () => {
    expect(new Set(data.customers.map((c) => c.id)).size).toBe(500);
    expect(new Set(data.customers.map((c) => c.email)).size).toBe(500);
    expect(data.customers.every((c) => c.email.endsWith(".example"))).toBe(true);
  });

  it("keeps each customer history consistent", () => {
    for (const c of data.customers) {
      if (c.churnDate) expect(c.churnDate > c.signupDate).toBe(true);
      const dates = c.events.map((e) => e.date);
      expect([...dates].sort()).toEqual(dates);
      for (const e of c.events) {
        expect(e.date <= data.asOf).toBe(true);
        if (e.type === "invoice_paid") expect(e.amount).toBe(CUSTOMER_PLAN_PRICES[planAt(c, e.date)!]);
      }
    }
  });

  it("agrees between the customer table and the MRR KPI", () => {
    const series = getSeries();
    const latest = series[series.length - 1];
    const rows = getCustomerRows();
    expect(rows.reduce((sum, r) => sum + r.mrr, 0)).toBe(latest.mrr);
    expect(latest.mrr).toBe(mrrAt(data.customers, data.asOf));
    expect(rows.filter((r) => r.status === "active")).toHaveLength(latest.active);
  });
});
