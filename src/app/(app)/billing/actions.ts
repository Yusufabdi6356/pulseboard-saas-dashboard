"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Stripe from "stripe";
import { requireSession, writeSession } from "@/lib/auth";
import { getWorkspacePlan, workspacePlanRank } from "@/lib/plans";
import { getBillingMode } from "@/lib/stripe-config";

async function originFromRequest(): Promise<string> {
  if (process.env.APP_URL) return process.env.APP_URL.replace(/\/$/, "");
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3102";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function startUpgrade(form: FormData): Promise<void> {
  const session = await requireSession();
  const plan = getWorkspacePlan(String(form.get("plan") ?? ""));
  if (!plan || workspacePlanRank(plan.id) <= workspacePlanRank(session.plan)) {
    redirect("/billing?error=plan");
  }

  const billing = getBillingMode();
  if (billing.mode === "stripe") {
    // Live path: Stripe Checkout in TEST mode only (getBillingMode refuses sk_live_ keys).
    const stripe = new Stripe(billing.secretKey);
    const origin = await originFromRequest();
    const checkout = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: billing.prices[plan.id], quantity: 1 }],
      customer_email: session.email,
      client_reference_id: session.sub,
      metadata: { plan: plan.id },
      success_url: `${origin}/billing/success?mode=stripe&plan=${plan.id}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/billing?canceled=1`,
    });
    if (!checkout.url) redirect("/billing?error=stripe");
    redirect(checkout.url);
  }

  // Demo path: no network call, no card. Record the new plan in the session cookie.
  await writeSession({ ...session, plan: plan.id });
  redirect(`/billing/success?mode=demo&plan=${plan.id}`);
}
