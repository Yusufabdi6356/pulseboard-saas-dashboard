import type { Metadata } from "next";
import { Wordmark } from "@/components/logo";
import { CONTAINER } from "@/components/page-header";
import { getSeries } from "@/lib/data";
import { BUSINESS, DEMO_ACCOUNT } from "@/lib/demo-account";
import { formatMonth } from "@/lib/dates";
import { formatUsd } from "@/lib/format";
import { isUsingFallbackSecret } from "@/lib/session";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in", alternates: { canonical: "/login" } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  if (isUsingFallbackSecret() && process.env.NODE_ENV === "production") {
    console.warn("SESSION_SECRET is not set; sessions use the built-in demo secret. Set it before real use.");
  }
  const next = typeof params.next === "string" ? params.next : "/overview";
  const signedOut = params.signedOut === "1";
  const series = getSeries().slice(1);
  const latest = series[series.length - 1];

  // A static pulse line of the real MRR series for the side panel.
  const max = Math.max(...series.map((p) => p.mrr));
  const points = series.map((p, i) => [(i / (series.length - 1)) * 400, 150 - (p.mrr / max) * 130]);
  const path = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

  return (
    <main id="main" className="min-h-dvh bg-page">
      <section className="pb-band">
        <div className={`${CONTAINER} flex min-h-[76px] items-center py-4 sm:min-h-[84px] sm:py-5`}>
          <Wordmark />
        </div>
        <div className={`${CONTAINER} grid gap-7 pt-4 sm:pt-8 lg:grid-cols-[minmax(0,1fr)_440px] lg:items-start lg:gap-16 lg:pt-12`}>
          <div className="lg:pb-16">
            <p className="text-[13px] font-semibold sm:text-[14px]">{BUSINESS.name} revenue analytics</p>
            <h1 className="mt-2 text-[28px] leading-[1.1] font-extrabold tracking-[-0.02em] sm:text-[40px] sm:tracking-[-0.03em]">
              Sign in to Pulseboard
            </h1>
            <p className="mt-2 max-w-[52ch]">
              Revenue analytics for {BUSINESS.name}, {BUSINESS.description}. The company and every customer are fictional.
            </p>

            <div className="pb-glass mt-8 hidden max-w-xl rounded-[24px] p-6 lg:block">
              <p className="text-[14px] font-semibold">
                {BUSINESS.name} MRR, {formatMonth(series[0].month)} to {formatMonth(latest.month)}
              </p>
              <p className="mt-2.5 text-[52px] leading-none font-extrabold tracking-[-0.03em] tabular-nums">{formatUsd(latest.mrr)}</p>
              <p className="mt-3 text-[13px] font-semibold">{latest.active} paying customers on Starter, Growth and Scale plans.</p>
              <svg viewBox="-8 -8 416 176" className="mt-6 w-full" aria-hidden="true">
                <path className="mrr-fill" d={`${path} L400,160 L0,160 Z`} fill="#ffffff" opacity="0.12" />
                <path className="mrr-line" pathLength={1} d={path} fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round" />
                <circle cx={points[points.length - 1][0]} cy={points[points.length - 1][1]} r="12" fill="#ffffff" opacity="0.3" className="mrr-dot mrr-ping" />
                <circle cx={points[points.length - 1][0]} cy={points[points.length - 1][1]} r="6" fill="#ffffff" className="mrr-dot" />
              </svg>
            </div>
          </div>

          <div className="pb-card relative z-10 -mb-24 p-5 text-ink sm:p-8 lg:-mb-16">
            <h2 className="text-[18px] font-extrabold">Demo account</h2>
            <div className="mt-3 rounded-2xl bg-sunk p-4">
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-[13px]">
                <dt className="text-ink-3">Email</dt>
                <dd className="font-semibold break-all select-all">{DEMO_ACCOUNT.email}</dd>
                <dt className="text-ink-3">Password</dt>
                <dd className="num font-semibold select-all">{DEMO_ACCOUNT.password}</dd>
              </dl>
              <p className="mt-2 text-[13px] text-ink-3">The form is already filled in with these.</p>
            </div>

            {signedOut && (
              <p role="status" className="mt-4 rounded-2xl bg-brand-wash px-4 py-2.5 text-[13px] font-semibold text-brand-ink">
                You signed out. The session cookie was removed.
              </p>
            )}

            <LoginForm next={next} email={DEMO_ACCOUNT.email} password={DEMO_ACCOUNT.password} />
          </div>
        </div>
      </section>
      <p className={`${CONTAINER} pt-32 pb-10 text-[13px] text-ink-3 lg:pt-24`}>
        {BUSINESS.name} is a fictional booking-software company. All data is sample data.
      </p>
    </main>
  );
}
