import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-4 py-24">
      <h1 className="font-display text-[31px] font-bold" style={{ fontStretch: "85%" }}>
        Page not found
      </h1>
      <p className="mt-2 text-ink-2">That customer or page does not exist in the Fernway demo data.</p>
      <Link href="/customers" className="mt-6 inline-flex h-10 items-center rounded-lg bg-brand px-4 font-medium text-white hover:bg-brand-hover">
        Back to customers
      </Link>
    </main>
  );
}
