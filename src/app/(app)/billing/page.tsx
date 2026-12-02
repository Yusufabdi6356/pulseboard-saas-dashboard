import type { Metadata } from "next";
import { Check, FlaskConical, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { requireSession } from "@/lib/auth";
import { WORKSPACE_PLANS, workspacePlanRank } from "@/lib/plans";
import { getBillingMode } from "@/lib/stripe-config";
import { startUpgrade } from "./actions";
import { SubmitButton } from "./submit-button";

export const metadata: Metadata = { title: "Billing" };

export default async function BillingPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const session = await requireSession();
  const params = await searchParams;
  const billing = getBillingMode();
  const currentRank = workspacePlanRank(session.plan);

  return (
    <div>
      <PageHeader title="Billing" description="Your Pulseboard subscription for the Fernway workspace." />

      <div
        className={`mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 ${
          billing.mode === "demo" ? "border-accent/60 bg-warn-bg" : "border-line bg-brand-wash"
        }`}
        data-testid="billing-mode"
      >
        {billing.mode === "demo" ? (
          <FlaskConical className="mt-0.5 size-5 shrink-0 text-ink-2" aria-hidden="true" />
        ) : (
          <ShieldCheck className="mt-0.5 size-5 shrink-0 text-brand-ink" aria-hidden="true" />
        )}
        <div className="text-[13px]">
          <p className="font-medium text-ink">{billing.mode === "demo" ? "Demo checkout" : "Stripe test mode"}</p>
          <p className="text-ink-2">
            {billing.mode === "demo"
              ? "Upgrading shows a simulated confirmation. No card is asked for and nothing is charged. Add Stripe test keys to use real Checkout."
              : "Upgrading opens Stripe Checkout with your test keys. Use a Stripe test card; no real money moves."}
          </p>
        </div>
      </div>

      {params.canceled === "1" && (
        <p role="status" className="mb-4 rounded-lg bg-sunk px-3 py-2 text-[13px] text-ink-2">
          Checkout was cancelled. Your plan has not changed.
        </p>
      )}
      {params.error && (
        <p role="alert" className="mb-4 rounded-lg bg-sunk px-3 py-2 text-[13px] text-bad">
          That upgrade could not be started. Pick a plan above your current one.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-3 lg:items-stretch">
        {WORKSPACE_PLANS.map((plan) => {
          const rank = workspacePlanRank(plan.id);
          const current = plan.id === session.plan;
          const featured = plan.id === "team";
          return (
            <section
              key={plan.id}
              aria-labelledby={`plan-${plan.id}`}
              className={`flex flex-col rounded-xl border bg-surface p-5 ${
                current ? "border-brand ring-1 ring-brand" : featured ? "border-line-strong" : "border-line"
              } ${featured ? "lg:-my-2 lg:py-7" : ""}`}
            >
              <div className="flex items-center justify-between gap-2">
                <h2 id={`plan-${plan.id}`} className="font-display text-[22px] font-bold" style={{ fontStretch: "85%" }}>
                  {plan.name}
                </h2>
                {current ? (
                  <span className="rounded-full bg-brand-wash px-2.5 py-0.5 text-[12px] font-medium text-brand-ink">Current plan</span>
                ) : featured && rank > currentRank ? (
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-[12px] font-medium text-accent-ink">Recommended</span>
                ) : null}
              </div>
              <p className="mt-1 text-ink-2">{plan.summary}</p>
              <p className="mt-4">
                <span className="text-[34px] leading-none font-semibold">${plan.price}</span>
                <span className="text-ink-3"> / month</span>
              </p>
              <ul className="mt-5 space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-brand-ink" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-6">
                {current ? (
                  <p className="flex h-10 items-center justify-center rounded-lg bg-sunk text-ink-2">You are on this plan</p>
                ) : rank > currentRank ? (
                  <form action={startUpgrade}>
                    <input type="hidden" name="plan" value={plan.id} />
                    <SubmitButton primary={featured}>Upgrade to {plan.name}</SubmitButton>
                  </form>
                ) : (
                  <p className="flex h-10 items-center justify-center rounded-lg text-[13px] text-ink-3">Included in your current plan</p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
