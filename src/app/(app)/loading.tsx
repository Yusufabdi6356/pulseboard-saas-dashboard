import { CONTAINER } from "@/components/page-header";

export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading</span>
      <section className="pb-band pt-[76px] pb-[88px] sm:pt-[84px] sm:pb-24">
        <div className={`${CONTAINER} pt-6 sm:pt-9`}>
          <div className="pb-shimmer h-10 w-64 max-w-full rounded-full bg-white/20" />
          <div className="pb-shimmer mt-7 h-32 rounded-[24px] bg-white/14" />
        </div>
      </section>
      <div className={`${CONTAINER} relative -mt-14 grid gap-4 pb-14 sm:-mt-16 md:grid-cols-2`}>
        <div className="pb-shimmer pb-card h-72" />
        <div className="pb-shimmer pb-card h-72" />
      </div>
    </div>
  );
}
