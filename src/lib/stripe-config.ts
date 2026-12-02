import { WORKSPACE_PLANS, type WorkspacePlanId } from "@/lib/plans";

export type BillingMode =
  | { mode: "stripe"; secretKey: string; prices: Record<WorkspacePlanId, string> }
  | { mode: "demo"; reason: string };

type Env = Record<string, string | undefined>;

/**
 * Live checkout runs only when a Stripe TEST key and every plan's price ID are
 * present. A live key (sk_live_) is refused so this demo can never take money.
 */
export function getBillingMode(env: Env = process.env): BillingMode {
  const secretKey = env.STRIPE_SECRET_KEY?.trim();
  if (!secretKey) return { mode: "demo", reason: "STRIPE_SECRET_KEY is not set" };
  if (!secretKey.startsWith("sk_test_")) {
    return { mode: "demo", reason: "STRIPE_SECRET_KEY is not a test-mode key (sk_test_...)" };
  }
  const prices = {} as Record<WorkspacePlanId, string>;
  for (const plan of WORKSPACE_PLANS) {
    const priceId = env[plan.stripePriceEnv]?.trim();
    if (!priceId || !priceId.startsWith("price_")) {
      return { mode: "demo", reason: `${plan.stripePriceEnv} is not set` };
    }
    prices[plan.id] = priceId;
  }
  return { mode: "stripe", secretKey, prices };
}
