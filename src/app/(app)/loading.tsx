export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Loading</span>
      <div className="pb-shimmer mb-6 h-9 w-48 rounded-md bg-sunk" />
      <div className="pb-shimmer h-40 rounded-xl border border-line bg-surface" />
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.8fr_1fr]">
        <div className="pb-shimmer h-72 rounded-xl border border-line bg-surface" />
        <div className="pb-shimmer h-72 rounded-xl border border-line bg-surface" />
      </div>
    </div>
  );
}
