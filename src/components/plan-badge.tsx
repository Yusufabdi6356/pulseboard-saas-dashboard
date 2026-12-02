import { CircleCheck, CircleSlash } from "lucide-react";
import { CUSTOMER_PLANS, type CustomerPlanId } from "@/lib/plans";

export const PLAN_COLOR: Record<CustomerPlanId, string> = {
  starter: "var(--series-1)",
  growth: "var(--series-2)",
  scale: "var(--series-3)",
};

export function PlanBadge({ plan }: { plan: CustomerPlanId }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span className="size-2 rounded-full" style={{ background: PLAN_COLOR[plan] }} aria-hidden="true" />
      {CUSTOMER_PLANS[plan].name}
    </span>
  );
}

export function StatusBadge({ status }: { status: "active" | "churned" }) {
  return status === "active" ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-brand-wash px-2 py-0.5 text-[12px] font-medium text-brand-ink">
      <CircleCheck className="size-3.5" aria-hidden="true" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-sunk px-2 py-0.5 text-[12px] font-medium text-ink-2">
      <CircleSlash className="size-3.5" aria-hidden="true" />
      Churned
    </span>
  );
}
