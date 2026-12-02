import type { Metadata } from "next";
import { Wordmark } from "@/components/logo";
import { getSeries } from "@/lib/data";
import { BUSINESS, DEMO_ACCOUNT } from "@/lib/demo-account";
import { formatMonth } from "@/lib/dates";
import { formatUsd } from "@/lib/format";
import { isUsingFallbackSecret } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : "/overview";
  const signedOut = params.signedOut === "1";
  const series = getSeries().slice(1);
  const latest = series[series.length - 1];

  // A static pulse line of the real MRR series for the side panel.
  const max = Math.max(...series.map((p) => p.mrr));
  const points = series.map((p, i) => [(i / (series.length - 1)) * 400, 150 - (p.mrr / max) * 130]);
  const path = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

  return (
    <main className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className="flex flex-col px-4 py-8 sm:px-10 lg:px-16">
        <Wordmark tone="page" />
        <div className="my-auto w-full max-w-sm py-10">
          <h1 className="font-display text-[31px] leading-tight font-bold tracking-tight" style={{ fontStretch: "85%" }}>
            Sign in
          </h1>
          <p className="mt-2 text-ink-2">
            Revenue analytics for {BUSINESS.name}, {BUSINESS.description}. The company and every customer are fictional.
          </p>

          <div className="mt-6 rounded-lg border border-line bg-surface p-4">
            <p className="font-medium">Demo account</p>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[13px]">
              <dt className="text-ink-3">Email</dt>
              <dd className="font-medium select-all">{DEMO_ACCOUNT.email}</dd>
              <dt className="text-ink-3">Password</dt>
              <dd className="font-medium select-all">{DEMO_ACCOUNT.password}</dd>
            </dl>
            <p className="mt-2 text-[13px] text-ink-3">The form is already filled in with these.</p>
          </div>

          {signedOut && (
            <p role="status" className="mt-4 rounded-md bg-brand-wash px-3 py-2 text-[13px] text-brand-ink">
              You signed out. The session cookie was removed.
            </p>
          )}

          <LoginForm next={next} email={DEMO_ACCOUNT.email} password={DEMO_ACCOUNT.password} />

          {isUsingFallbackSecret() && process.env.NODE_ENV === "production" && (
            <p className="mt-6 text-[12px] text-ink-3">
              SESSION_SECRET is not set, so sessions are signed with the built-in demo secret. Set it before real use.
            </p>
          )}
        </div>
      </section>

      <aside className="relative hidden overflow-hidden bg-rail text-rail-ink lg:flex lg:flex-col lg:justify-end lg:p-14">
        <div className="max-w-md">
          <p className="text-rail-ink-2">{BUSINESS.name} MRR, {formatMonth(series[0].month)} to {formatMonth(latest.month)}</p>
          <p className="mt-1 text-[56px] leading-none font-semibold text-white">{formatUsd(latest.mrr)}</p>
          <p className="mt-3 text-rail-ink-2">
            {latest.active} paying customers on Starter, Growth and Scale plans.
          </p>
        </div>
        <svg viewBox="-8 0 416 160" className="mt-10 w-full" aria-hidden="true">
          <path d={`${path} L400,160 L0,160 Z`} fill="var(--rail-mark)" opacity="0.08" />
          <path d={path} fill="none" stroke="var(--rail-mark)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx={points[points.length - 1][0]} cy={points[points.length - 1][1]} r="5" fill="var(--rail-mark)" stroke="var(--rail)" strokeWidth="2" />
        </svg>
      </aside>
    </main>
  );
}
