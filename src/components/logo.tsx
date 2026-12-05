export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="10" fill="#ffffff" />
      <path
        d="M7 17h4.5l2.5-7 4.5 13 2.5-6H25"
        fill="none"
        stroke="#5b45ff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The wordmark always sits on the gradient band or the indigo drawer, so it is white. */
export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="text-[19px] font-extrabold tracking-[-0.02em] text-white">Pulseboard</span>
    </span>
  );
}
