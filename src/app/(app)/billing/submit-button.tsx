"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";

export function SubmitButton({ children, primary = false }: { children: React.ReactNode; primary?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={`flex h-10 w-full items-center justify-center gap-2 rounded-lg font-medium transition-colors active:translate-y-px disabled:opacity-70 ${
        primary ? "bg-brand text-white hover:bg-brand-hover" : "border border-line-strong bg-surface hover:bg-sunk"
      }`}
    >
      {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {pending ? "Starting checkout" : children}
    </button>
  );
}
