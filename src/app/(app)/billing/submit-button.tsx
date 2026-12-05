"use client";

import { useFormStatus } from "react-dom";
import { LoaderCircle } from "lucide-react";
import { PILL_PRIMARY, PILL_SECONDARY } from "@/components/page-header";

export function SubmitButton({ children, primary = false }: { children: React.ReactNode; primary?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={`${primary ? PILL_PRIMARY : PILL_SECONDARY} w-full`}>
      {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {pending ? "Starting checkout" : children}
    </button>
  );
}
