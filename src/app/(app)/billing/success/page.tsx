import type { Metadata } from "next";
import Link from "next/link";
import { getWorkspacePlan } from "@/lib/plans";

export const metadata: Metadata = { title: "Upgrade confirmed" };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const plan = getWorkspacePlan(params.plan) ?? getWorkspacePlan("team")!;
  const demo = params.mode !== "stripe";

  return (
    <div className="mx-auto max-w-lg py-6 sm:py-12">
      <svg viewBox="0 0 48 48" className="size-14" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="var(--brand-wash)" />
        <path className="pb-draw" d="M15 24.5l6 6 12-13" fill="none" stroke="var(--brand-ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h1 className="mt-5 font-display text-[31px] leading-tight font-bold tracking-tight" style={{ fontStretch: "85%" }}>
        {demo ? `You're on ${plan.name} (simulated)` : `Checkout complete for ${plan.name}`}
      </h1>
      <p className="mt-2 text-ink-2">
        {demo
          ? "This was a demo checkout. No card was asked for, no payment was taken, and no request went to Stripe. The new plan is stored in your session so the rest of the app reflects it."
          : "Stripe returned you after a test-mode checkout. In production, a webhook would confirm the subscription before the plan changes; this demo does not include that webhook."}
      </p>

      <dl className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface text-[14px]">
        <div className="flex justify-between px-4 py-3">
          <dt className="text-ink-3">Plan</dt>
          <dd className="font-medium">{plan.name}</dd>
        </div>
        <div className="flex justify-between px-4 py-3">
          <dt className="text-ink-3">Price</dt>
          <dd className="font-medium">${plan.price} / month</dd>
        </div>
        <div className="flex justify-between px-4 py-3">
          <dt className="text-ink-3">Charged today</dt>
          <dd className="font-medium">{demo ? "$0.00 (demo)" : "Stripe test mode"}</dd>
        </div>
        {!demo && params.session_id && (
          <div className="flex justify-between gap-4 px-4 py-3">
            <dt className="text-ink-3">Checkout session</dt>
            <dd className="truncate font-medium">{params.session_id}</dd>
          </div>
        )}
      </dl>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/billing" className="inline-flex h-10 items-center rounded-lg bg-brand px-4 font-medium text-white hover:bg-brand-hover">
          Back to billing
        </Link>
        <Link href="/overview" className="inline-flex h-10 items-center rounded-lg border border-line-strong px-4 font-medium hover:bg-sunk">
          Go to overview
        </Link>
      </div>
    </div>
  );
}
