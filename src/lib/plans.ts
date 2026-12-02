/**
 * Two sets of plans live in this app, and they are easy to mix up:
 *
 * - CUSTOMER_PLANS are what Fernway (the fictional subscription business we
 *   are analysing) sells to its own customers. Every metric uses these prices.
 * - WORKSPACE_PLANS are what Pulseboard charges the person using the dashboard.
 *   They only appear on the Billing page.
 */

export type CustomerPlanId = "starter" | "growth" | "scale";

export interface CustomerPlan {
  id: CustomerPlanId;
  name: string;
  /** Monthly price in whole US dollars. */
  price: number;
}

export const CUSTOMER_PLANS: Record<CustomerPlanId, CustomerPlan> = {
  starter: { id: "starter", name: "Starter", price: 29 },
  growth: { id: "growth", name: "Growth", price: 79 },
  scale: { id: "scale", name: "Scale", price: 249 },
};

export const CUSTOMER_PLAN_ORDER: CustomerPlanId[] = ["starter", "growth", "scale"];

export const CUSTOMER_PLAN_PRICES: Record<CustomerPlanId, number> = {
  starter: CUSTOMER_PLANS.starter.price,
  growth: CUSTOMER_PLANS.growth.price,
  scale: CUSTOMER_PLANS.scale.price,
};

export function isCustomerPlanId(value: unknown): value is CustomerPlanId {
  return value === "starter" || value === "growth" || value === "scale";
}

export type WorkspacePlanId = "solo" | "team" | "company";

export interface WorkspacePlan {
  id: WorkspacePlanId;
  name: string;
  price: number;
  summary: string;
  features: string[];
  /** Env var that holds the Stripe test-mode price ID for this plan. */
  stripePriceEnv: string;
}

export const WORKSPACE_PLANS: WorkspacePlan[] = [
  {
    id: "solo",
    name: "Solo",
    price: 19,
    summary: "One analyst watching one product.",
    features: ["1 seat", "12 months of history", "Weekly email digest"],
    stripePriceEnv: "STRIPE_PRICE_SOLO",
  },
  {
    id: "team",
    name: "Team",
    price: 59,
    summary: "For a finance or growth team that shares numbers.",
    features: ["5 seats", "Full history", "CSV export", "Slack alerts on churn spikes"],
    stripePriceEnv: "STRIPE_PRICE_TEAM",
  },
  {
    id: "company",
    name: "Company",
    price: 149,
    summary: "Board reporting and access control.",
    features: ["Unlimited seats", "SSO", "API access", "Board-ready PDF reports"],
    stripePriceEnv: "STRIPE_PRICE_COMPANY",
  },
];

export function getWorkspacePlan(id: string | undefined | null): WorkspacePlan | undefined {
  return WORKSPACE_PLANS.find((plan) => plan.id === id);
}

export function workspacePlanRank(id: WorkspacePlanId): number {
  return WORKSPACE_PLANS.findIndex((plan) => plan.id === id);
}
