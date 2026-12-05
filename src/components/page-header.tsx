/**
 * Page layout pieces.
 *
 * Every signed-in page starts with a PageBand: the gradient band that holds the
 * page title (the app header floats over its top edge). PageBody follows it and
 * pulls its white cards up so they overlap the band from below.
 */

export const CONTAINER = "mx-auto w-full max-w-[1240px] px-4 sm:px-8";

export function PageBand({
  lead,
  eyebrow,
  title,
  description,
  actions,
  flush = false,
  children,
}: {
  /** Shown above the title, outside the heading (a back link, for example). */
  lead?: React.ReactNode;
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** Phone only: no bottom padding, so the last child can hang below the band (it sets its own negative margin). */
  flush?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <section className={`pb-band pt-[76px] sm:pt-[84px] ${flush ? "pb-0 md:pb-24" : "pb-[88px] sm:pb-24"}`}>
      <div className={`${CONTAINER} pt-6 sm:pt-9`}>
        {lead && <div className="mb-3">{lead}</div>}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-5">
          <div className="min-w-0">
            <h1 className="text-[28px] leading-[1.1] font-extrabold tracking-[-0.02em] sm:text-[40px] sm:tracking-[-0.03em]">
              {eyebrow && <span className="mb-2 block text-[13px] font-semibold tracking-normal sm:text-[14px]">{eyebrow}</span>}
              {title}
            </h1>
            {description && <p className="mt-2 max-w-[62ch] text-[14px] text-white">{description}</p>}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
        {children}
      </div>
    </section>
  );
}

export function PageBody({ className = "-mt-14 sm:-mt-16", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`${CONTAINER} relative pb-14 ${className}`}>{children}</div>;
}

/** White rounded card with the soft violet shadow. */
export function Panel({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <section className={`pb-card ${className}`}>{children}</section>;
}

export function CardTitle({ children, sub }: { children: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-[16px] font-extrabold sm:text-[18px]">{children}</h2>
      {sub && <p className="mt-0.5 text-[13px] text-ink-3">{sub}</p>}
    </div>
  );
}

/** Pill buttons and links share these looks. */
export const PILL_PRIMARY =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-brand px-5 font-bold text-white transition-colors hover:bg-brand-hover active:translate-y-px disabled:opacity-70";
export const PILL_SECONDARY =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line-strong bg-surface px-5 font-bold text-ink transition-colors hover:bg-sunk active:translate-y-px disabled:opacity-40";
/** Pill on the gradient band. */
export const PILL_GLASS =
  "pb-glass inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 font-bold text-white transition-colors hover:bg-white/25";
