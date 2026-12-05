import type { Metadata } from "next";
import { PageBand, PageBody } from "@/components/page-header";
import { getCustomerRows } from "@/lib/data";
import { CustomersTable, type SortKey, type TableState } from "./customers-table";

export const metadata: Metadata = { title: "Customers" };

const SORTS: SortKey[] = ["name", "mrr", "signupDate", "plan"];

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const p = await searchParams;
  const initial: TableState = {
    q: p.q ?? "",
    plan: ["starter", "growth", "scale"].includes(p.plan ?? "") ? p.plan! : "all",
    status: ["active", "churned"].includes(p.status ?? "") ? p.status! : "all",
    sort: SORTS.includes(p.sort as SortKey) ? (p.sort as SortKey) : "mrr",
    dir: p.dir === "asc" ? "asc" : "desc",
    page: Math.max(1, Number.parseInt(p.page ?? "1", 10) || 1),
  };
  const rows = getCustomerRows();
  return (
    <div>
      <PageBand title="Customers" description="Every Fernway account, current and churned. Select a row to see its history." />
      <PageBody>
        <CustomersTable rows={rows} initial={initial} />
      </PageBody>
    </div>
  );
}
