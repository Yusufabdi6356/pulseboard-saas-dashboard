import Link from "next/link";
import { Wordmark } from "@/components/logo";
import { CONTAINER, PILL_PRIMARY } from "@/components/page-header";

export default function NotFound() {
  return (
    <main className="min-h-dvh bg-page">
      <section className="pb-band pt-6 pb-24">
        <div className={CONTAINER}>
          <Wordmark />
          <h1 className="mt-12 text-[28px] leading-tight font-extrabold tracking-[-0.02em] sm:text-[40px]">Page not found</h1>
          <p className="mt-2 max-w-[60ch]">That customer or page does not exist in the Fernway demo data.</p>
        </div>
      </section>
      <div className={`${CONTAINER} relative -mt-14`}>
        <div className="pb-card max-w-md p-6">
          <p className="text-ink-2">Customers are listed on the Customers page, with search and filters.</p>
          <Link href="/overview" className={`${PILL_PRIMARY} mt-5`}>
            Back to the dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}
