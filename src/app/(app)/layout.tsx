import { AppShell } from "@/components/app-shell";
import { requireSession } from "@/lib/auth";
import { getWorkspacePlan } from "@/lib/plans";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession();
  return (
    <AppShell user={{ name: session.name, email: session.email }} planName={getWorkspacePlan(session.plan)?.name ?? "Solo"}>
      {children}
    </AppShell>
  );
}
