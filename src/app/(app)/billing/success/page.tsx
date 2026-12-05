import type { Metadata } from "next";
import Link from "next/link";
import { PageBand, PageBody, PILL_PRIMARY, PILL_SECONDARY } from "@/components/page-header";
import { getWorkspacePlan } from "@/lib/plans";

export const metadata: Metadata = { title: "Upgrade confirmed" };

export default async function SuccessPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  const plan = getWorkspacePlan(params.plan) ?? getWorkspacePlan("team")!;
  const demo = params.mode !== "stripe";

  return (
    <div>
      <PageBand
        lead={
          <svg viewBox="0 0 48 48" className="size-14" aria-hidden="true">
            <circle cx="24" cy="24" r="22" fill="#ffffff" />
            <path className="pb-draw" d="M15 24.5l6 6 12-13" fill="none" stroke="#5b45ff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        }
        title={demo ? `You're on ${plan.name} (simulated)` : `Checkout complete for ${plan.name}`}
        description={
          demo
            ? "This was a demo checkout. No card was asked for, no payment was taken, and no request went to Stripe. The new plan is stored in your session so the rest of the app reflects it."
            : "Stripe returned you after a test-mode checkout. In production, a webhook would confirm the subscription before the plan changes; this demo does not include that webhook."
        }
      />

      <PageBody>
        <div className="max-w-xl">
          <dl className="pb-card divide-y divide-line px-2 text-[14px]">
            <div className="flex justify-between gap-4 px-4 py-4">
              <dt className="text-ink-3">Plan</dt>
              <dd className="font-bold">{plan.name}</dd>
            </div>
            <div className="flex justify-between gap-4 px-4 py-4">
              <dt className="text-ink-3">Price</dt>
              <dd className="num font-semibold">${plan.price} / month</dd>
            </div>
            <div className="flex justify-between gap-4 px-4 py-4">
              <dt className="text-ink-3">Charged today</dt>
              <dd className="num font-semibold">{demo ? "$0.00 (demo)" : "Stripe test mode"}</dd>
            </div>
            {!demo && params.session_id && (
              <div className="flex justify-between gap-4 px-4 py-4">
                <dt className="text-ink-3">Checkout session</dt>
                <dd className="num truncate font-semibold">{params.session_id}</dd>
              </div>
            )}
          </dl>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/billing" className={PILL_PRIMARY}>
              Back to billing
            </Link>
            <Link href="/overview" className={PILL_SECONDARY}>
              Go to overview
            </Link>
          </div>
        </div>
      </PageBody>
    </div>
  );
}
