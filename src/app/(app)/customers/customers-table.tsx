"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search, SearchX } from "lucide-react";
import { PILL_SECONDARY } from "@/components/page-header";
import { Avatar, PlanBadge, StatusBadge } from "@/components/plan-badge";
import type { CustomerRow } from "@/lib/data";
import { formatDate } from "@/lib/dates";
import { formatUsd } from "@/lib/format";
import { CUSTOMER_PLAN_ORDER, CUSTOMER_PLANS } from "@/lib/plans";

export type SortKey = "name" | "mrr" | "signupDate" | "plan";
export interface TableState {
  q: string;
  plan: string;
  status: string;
  sort: SortKey;
  dir: "asc" | "desc";
  page: number;
}

const PAGE_SIZE = 20;
const PLAN_RANK = { starter: 0, growth: 1, scale: 2 };

function writeUrl(state: TableState) {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.plan !== "all") params.set("plan", state.plan);
  if (state.status !== "all") params.set("status", state.status);
  if (state.sort !== "mrr" || state.dir !== "desc") {
    params.set("sort", state.sort);
    params.set("dir", state.dir);
  }
  if (state.page > 1) params.set("page", String(state.page));
  const qs = params.toString();
  window.history.replaceState(null, "", qs ? `/customers?${qs}` : "/customers");
}

export function CustomersTable({ rows, initial }: { rows: CustomerRow[]; initial: TableState }) {
  const router = useRouter();
  const [state, setState] = useState<TableState>(initial);

  const update = (patch: Partial<TableState>) => {
    const next = { ...state, page: 1, ...patch };
    setState(next);
    writeUrl(next);
  };

  const filtered = useMemo(() => {
    const q = state.q.trim().toLowerCase();
    const out = rows.filter(
      (r) =>
        (state.plan === "all" || r.plan === state.plan) &&
        (state.status === "all" || r.status === state.status) &&
        (!q || r.name.toLowerCase().includes(q) || r.company.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)),
    );
    const sign = state.dir === "asc" ? 1 : -1;
    out.sort((a, b) => {
      let cmp = 0;
      if (state.sort === "name") cmp = a.name.localeCompare(b.name);
      else if (state.sort === "mrr") cmp = a.mrr - b.mrr;
      else if (state.sort === "plan") cmp = PLAN_RANK[a.plan] - PLAN_RANK[b.plan];
      else cmp = a.signupDate.localeCompare(b.signupDate);
      return cmp * sign || a.id.localeCompare(b.id);
    });
    return out;
  }, [rows, state.q, state.plan, state.status, state.sort, state.dir]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(state.page, pages);
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const sortHeader = (key: SortKey, label: string, align: "left" | "right" = "left", extra = "") => {
    const active = state.sort === key;
    const nextDir = active && state.dir === "desc" ? "asc" : active ? "desc" : key === "name" ? "asc" : "desc";
    return (
      <th
        scope="col"
        aria-sort={active ? (state.dir === "asc" ? "ascending" : "descending") : "none"}
        className={`px-4 py-1 font-bold ${align === "right" ? "text-right" : "text-left"} ${extra}`}
      >
        <button
          type="button"
          onClick={() => update({ sort: key, dir: nextDir })}
          className={`inline-flex min-h-11 min-w-11 items-center gap-1 rounded-full hover:text-ink ${active ? "text-ink" : ""}`}
        >
          {label}
          {active ? (
            state.dir === "asc" ? (
              <ArrowUp className="size-3.5" aria-hidden="true" />
            ) : (
              <ArrowDown className="size-3.5" aria-hidden="true" />
            )
          ) : null}
        </button>
      </th>
    );
  };

  const selectClass =
    "min-h-11 rounded-full border border-line-strong bg-surface px-4 pr-9 text-[14px] font-semibold text-ink outline-none focus:border-brand focus-visible:outline-2";

  return (
    <div>
      <div className="pb-card flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:p-4">
        <label className="relative flex-1 sm:max-w-sm">
          <span className="sr-only">Search customers</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
          <input
            type="search"
            value={state.q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="Search name, company or email"
            className="min-h-11 w-full rounded-full border border-line-strong bg-surface pr-4 pl-10 outline-none placeholder:text-ink-3 focus:border-brand focus-visible:outline-2"
          />
        </label>
        <div className="flex gap-3">
          <label className="flex-1 sm:flex-none">
            <span className="sr-only">Filter by plan</span>
            <select value={state.plan} onChange={(e) => update({ plan: e.target.value })} className={`${selectClass} w-full`}>
              <option value="all">All plans</option>
              {CUSTOMER_PLAN_ORDER.map((id) => (
                <option key={id} value={id}>
                  {CUSTOMER_PLANS[id].name}
                </option>
              ))}
            </select>
          </label>
          <label className="flex-1 sm:flex-none">
            <span className="sr-only">Filter by status</span>
            <select value={state.status} onChange={(e) => update({ status: e.target.value })} className={`${selectClass} w-full`}>
              <option value="all">Any status</option>
              <option value="active">Active</option>
              <option value="churned">Churned</option>
            </select>
          </label>
        </div>
        <p className="px-1 text-[13px] font-semibold text-ink-3 sm:ml-auto sm:pr-2" aria-live="polite">
          {filtered.length} of {rows.length} customers
        </p>
      </div>

      <div className="pb-card mt-3 overflow-hidden sm:mt-4">
        {visible.length === 0 ? (
          <div className="flex flex-col items-start gap-3 px-6 py-12 sm:items-center sm:text-center">
            <SearchX className="size-6 text-ink-3" aria-hidden="true" />
            <div>
              <p className="font-medium">No customers match these filters</p>
              <p className="text-ink-2">Try a shorter search, or clear the filters to see all {rows.length}.</p>
            </div>
            <button type="button" onClick={() => update({ q: "", plan: "all", status: "all" })} className={PILL_SECONDARY}>
              Clear filters
            </button>
          </div>
        ) : (
          <table className="w-full text-[14px]">
            <thead className="border-b border-line text-[13px] text-ink-3">
              <tr>
                {sortHeader("name", "Customer")}
                {sortHeader("plan", "Plan", "left", "hidden sm:table-cell")}
                <th scope="col" className="hidden px-4 py-1 text-left font-bold md:table-cell">
                  Status
                </th>
                {sortHeader("signupDate", "Joined", "left", "hidden lg:table-cell")}
                {sortHeader("mrr", "MRR", "right")}
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => router.push(`/customers/${r.id}`)}
                  className="cursor-pointer border-t border-line transition-colors first:border-t-0 hover:bg-sunk"
                >
                  <td className="max-w-0 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar text={r.company} plan={r.plan} className="hidden size-9 sm:grid" />
                      <div className="min-w-0">
                        <Link
                          href={`/customers/${r.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="block truncate py-0.5 font-bold hover:underline"
                        >
                          {r.name}
                        </Link>
                        <span className="block truncate text-[13px] text-ink-3">
                          {r.company}
                          <span className="sm:hidden">
                            {" "}
                            / {CUSTOMER_PLANS[r.plan].name}
                            {r.status === "churned" ? ", churned" : ""}
                          </span>
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <PlanBadge plan={r.plan} />
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="hidden px-4 py-3 text-ink-2 lg:table-cell">{formatDate(r.signupDate)}</td>
                  <td className="num px-4 py-3 text-right font-semibold">
                    {r.mrr ? formatUsd(r.mrr) : <span className="text-ink-3">$0</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {filtered.length > 0 && (
        <nav aria-label="Pagination" className="mt-4 flex items-center justify-between gap-3 text-[13px]">
          <p className="font-semibold text-ink-3">
            Page {page} of {pages}
          </p>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => update({ page: page - 1 })} className={`${PILL_SECONDARY} px-4`}>
              <ChevronLeft className="size-4" aria-hidden="true" />
              Previous
            </button>
            <button type="button" disabled={page >= pages} onClick={() => update({ page: page + 1 })} className={`${PILL_SECONDARY} px-4`}>
              Next
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </div>
  );
}
