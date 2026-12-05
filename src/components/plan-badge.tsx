import { CircleCheck, CircleSlash } from "lucide-react";
import { CUSTOMER_PLANS, type CustomerPlanId } from "@/lib/plans";

/** Plan identity: Scale violet, Growth orange, Starter cyan. */
export const PLAN_COLOR: Record<CustomerPlanId, string> = {
  starter: "var(--plan-starter)",
  growth: "var(--plan-growth)",
  scale: "var(--plan-scale)",
};

export const PLAN_WASH: Record<CustomerPlanId, string> = {
  starter: "var(--plan-starter-wash)",
  growth: "var(--plan-growth-wash)",
  scale: "var(--plan-scale-wash)",
};

/** Text colour on the matching wash (at least 4.5:1). */
export const PLAN_INK: Record<CustomerPlanId, string> = {
  starter: "var(--plan-starter-ink)",
  growth: "var(--plan-growth-ink)",
  scale: "var(--plan-scale-ink)",
};

export function PlanBadge({ plan }: { plan: CustomerPlanId }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-semibold whitespace-nowrap">
      <span className="size-2.5 rounded-full" style={{ background: PLAN_COLOR[plan] }} aria-hidden="true" />
      {CUSTOMER_PLANS[plan].name}
    </span>
  );
}

/** Rounded-square initials tile in the plan's wash. */
export function Avatar({ text, plan, className = "size-9" }: { text: string; plan: CustomerPlanId; className?: string }) {
  const letters = text
    .replace(/&/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      className={`grid shrink-0 place-items-center rounded-xl text-[13px] font-extrabold ${className}`}
      style={{ background: PLAN_WASH[plan], color: PLAN_INK[plan] }}
      aria-hidden="true"
    >
      {letters}
    </span>
  );
}

export function StatusBadge({ status }: { status: "active" | "churned" }) {
  return status === "active" ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-good-wash px-2.5 py-1 text-[12px] font-extrabold text-good">
      <CircleCheck className="size-3.5" aria-hidden="true" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-sunk px-2.5 py-1 text-[12px] font-extrabold text-ink-2">
      <CircleSlash className="size-3.5" aria-hidden="true" />
      Churned
    </span>
  );
}
