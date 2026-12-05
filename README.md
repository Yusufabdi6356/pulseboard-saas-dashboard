# Pulseboard

**Live demo:** https://saas-dashboard-three-coral.vercel.app/login (demo mode, made-up data)

![Pulseboard overview with MRR, churn and customer charts](proof/screenshots/desktop-02-overview-6m.png)

**Type:** Plus Jakarta Sans (headings, UI, chart labels) with JetBrains Mono for every figure; scale 12 / 13 / 14 / 16 / 18 / 26 / 34 / 40 / 52 px.
**Colour:** a gradient band of deep indigo `#1a1446` lit by static violet, pink, amber and cyan blobs (with a 60% indigo scrim so white text stays at 5.6:1 or better) carries each page title and frosted-glass figures; white cards and violet `#5b45ff` pill buttons sit below it. Plans: Scale violet `#6a55ff`, Growth orange `#ff9f1c`, Starter cyan `#0fb5cc`. New customers in violet, lost customers in pink `#ff5fa2`. Dark mode swaps the page and cards to dark indigo; the band stays.
**Spacing and radius:** 4 px grid; 24 px radius on cards and glass panels, full round on buttons, inputs and nav pills; every control is at least 44 px tall.

Pulseboard is a subscription analytics dashboard for Fernway, a fictional company that sells online booking software to clinics, studios and salons. It answers the questions a founder or finance lead asks every week: what is MRR, how many customers do we have, how fast are they leaving, and who are they.

The company, its 500 customers and every name and email in the app are invented. Emails use the reserved `.example` domain.

## Features

- **Login** with a demo account. The credentials are printed on the login page and prefilled. Sessions are an HMAC-signed cookie (Web Crypto, no auth service). `src/proxy.ts` (Next.js 16's name for middleware) sends every route except `/login` to the login page when the cookie is missing, forged or expired; server components and server actions check the session again.
- **Overview:** a headline written from the data ("Revenue is up 47% since May"), MRR, active customers, churn rate and ARPU with a 3 / 6 / 12 / 18 month selector, an MRR area chart, a gained-versus-lost column chart, MRR by plan and the newest customers. Every chart has a "View as table" fallback.
- **Customers:** search (name, company, email), filter by plan and status, sortable columns, 20 rows per page. State is kept in the URL. Clicking a row opens the customer page with key figures, plan history and an activity timeline (signup, invoices, upgrades, downgrades, failed and recovered payments, cancellation).
- **Billing:** three plan cards. In demo mode "Upgrade" shows a simulated confirmation and stores the new plan in the session. With Stripe test keys set, it opens Stripe Checkout instead.
- **Settings:** profile form with client and server validation (same rules in both), plus a dark-mode switch saved in a cookie so the server renders the right theme with no flash.
- **Data:** `src/lib/data/generate.ts` builds the dataset from a fixed seed (mulberry32): 500 customers, 130 of them from the year before the 18 reporting months (Jun 2025 to Nov 2026). Same seed, same numbers, every run. No database; it is generated in memory once per server process.

## Metric definitions

Defined in `src/lib/metrics.ts` and pinned by unit tests:

- **Active** at a date: signed up on or before it and not yet churned (a customer stops counting on their churn date).
- **MRR:** sum of the monthly plan price of active customers, using the plan in effect that day. Starter $29, Growth $79, Scale $249.
- **Churn rate (month):** customers who churned in the month divided by customers active at the end of the previous month. The KPI shows the average monthly rate over the selected period, compared with the period of the same length before it.
- **ARPU:** MRR divided by active customers (0 when there are none).

## Run it

```bash
npm install
npm run dev        # http://localhost:3102
```

Sign in with `demo@pulseboard.example` / `pulse-demo-2026`.

Production build: `npm run build` then `npm run start` (also port 3102).

## Demo mode and live mode

With no environment variables the app runs fully in demo mode: built-in session secret, simulated checkout, no network calls.

Copy `.env.example` to `.env.local` to change that:

| Variable | Purpose |
|---|---|
| `SESSION_SECRET` | Signs the session cookie. Without it, a built-in dev secret is used and the login page says so in production builds. Set it before any real use. |
| `STRIPE_SECRET_KEY` | Must start with `sk_test_`. Live keys are refused and the app stays in demo mode. |
| `STRIPE_PRICE_SOLO`, `STRIPE_PRICE_TEAM`, `STRIPE_PRICE_COMPANY` | Stripe test-mode price IDs. All three plus the key are needed for live Checkout. |
| `APP_URL` | Optional base URL for Stripe return links. Defaults to the request host. |

## Tests

```bash
npm test           # Vitest: metrics, data generator, session signing, billing mode, profile validation
npm run test:e2e   # Playwright in the installed Microsoft Edge, desktop 1440x900 and mobile 375x812
```

The Playwright flow signs in (after a wrong-password attempt), switches the overview period, searches and filters customers, shows the empty state, opens a customer from a table row, runs the simulated upgrade, triggers profile validation errors, saves a valid profile, turns on dark mode, and logs out. It also checks that a signed-out visit to `/customers` redirects to login. It starts the production server itself (`npm run build` first).

## Screenshots (`proof/screenshots/`)

Each step is captured as `desktop-*` and `mobile-*`:

01 login, 01b login error, 02 overview (6M), 02b mobile menu open (mobile only), 03 overview (12M), 04 customer search with plan filter, 04b empty search result, 05 customer detail and timeline, 06 billing, 07 simulated upgrade confirmation, 08 settings validation errors, 09 settings in dark mode, 10 overview in dark mode, 11 signed out.

Also `desktop-focus-band.png` and `desktop-focus-card.png` show the keyboard focus ring on the gradient band and on a white card.

Command output is saved beside them: `proof/vitest-output.txt`, `proof/playwright-output.txt`, `proof/build-output.txt`, `proof/lint-output.txt`, and `proof/a11y-audit.txt` (axe-core WCAG 2.2 AA run on every page at both sizes in light and dark, plus the measured contrast of white text against the band pixels behind it).

## Not verified

- The Stripe Checkout path has not been run: no Stripe test keys were available, and the code was only checked by type-checking and by unit tests of the mode switch. There is no webhook handler, so in live mode the plan would not change until one is added.
- Tested in Edge only (Chromium). Not tested in Firefox or Safari, or with a screen reader.
- The demo profile and plan live in the session cookie, so they reset when you log out. That is deliberate (no database), not a bug.
