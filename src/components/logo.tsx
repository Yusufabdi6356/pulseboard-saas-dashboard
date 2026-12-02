export function LogoMark({ className = "size-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden="true">
      <rect width="28" height="28" rx="7" fill="var(--rail-mark)" />
      <path
        d="M4 16h5l2.5-6 4 11 3-8 1.5 3H24"
        fill="none"
        stroke="#0b1d18"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Wordmark({ tone = "rail" }: { tone?: "rail" | "page" }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span
        className={`font-display text-[19px] font-bold tracking-tight ${tone === "rail" ? "text-white" : "text-ink"}`}
        style={{ fontStretch: "80%" }}
      >
        Pulseboard
      </span>
    </span>
  );
}
