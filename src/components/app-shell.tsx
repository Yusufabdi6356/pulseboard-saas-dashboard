"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CreditCard, LayoutDashboard, LogOut, Menu, Settings, Users, X } from "lucide-react";
import { logout } from "@/app/actions";
import { Wordmark } from "@/components/logo";

const NAV = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/billing", label: "Billing", icon: CreditCard },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface ShellProps {
  user: { name: string; email: string };
  planName: string;
  children: React.ReactNode;
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <ul className="space-y-0.5">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`relative flex h-10 items-center gap-3 rounded-md px-3 transition-colors ${
                active ? "bg-rail-active font-medium text-white" : "text-rail-ink-2 hover:bg-rail-active hover:text-rail-ink"
              }`}
            >
              {active && <span className="absolute top-2 bottom-2 left-0 w-[3px] rounded-full bg-rail-mark" aria-hidden="true" />}
              <Icon className="size-[18px]" aria-hidden="true" />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function RailFooter({ user, planName }: Omit<ShellProps, "children">) {
  return (
    <div className="mt-auto space-y-4 border-t border-white/10 pt-4">
      <div className="px-3 text-[12px] leading-snug text-rail-ink-2">
        Fernway workspace, {planName} plan. Sample data for a fictional company.
      </div>
      <div className="flex items-center gap-3 px-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-[12px] font-semibold text-white" aria-hidden="true">
          {user.name
            .split(" ")
            .map((p) => p[0])
            .slice(0, 2)
            .join("")}
        </span>
        <div className="min-w-0">
          <p className="truncate font-medium text-white">{user.name}</p>
          <p className="truncate text-[12px] text-rail-ink-2">{user.email}</p>
        </div>
      </div>
      <form action={logout}>
        <button
          type="submit"
          className="flex h-10 w-full items-center gap-3 rounded-md px-3 text-rail-ink-2 transition-colors hover:bg-rail-active hover:text-rail-ink"
        >
          <LogOut className="size-[18px]" aria-hidden="true" />
          Log out
        </button>
      </form>
    </div>
  );
}

export function AppShell({ user, planName, children }: ShellProps) {
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

  // Close the drawer whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const opener = openRef.current;
    return () => {
      document.removeEventListener("keydown", onKey);
      opener?.focus();
    };
  }, [open]);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:bg-rail">
      {/* Desktop rail */}
      <aside className="sticky top-0 hidden h-dvh flex-col bg-rail px-3 py-5 lg:flex">
        <Link href="/overview" className="mb-8 px-3">
          <Wordmark />
        </Link>
        <nav aria-label="Main">
          <NavList />
        </nav>
        <RailFooter user={user} planName={planName} />
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-rail px-4 lg:hidden">
        <Link href="/overview" aria-label="Pulseboard overview">
          <Wordmark />
        </Link>
        <button
          ref={openRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          className="grid size-10 place-items-center rounded-md text-white hover:bg-rail-active"
        >
          <Menu className="size-5" aria-hidden="true" />
          <span className="sr-only">Open menu</span>
        </button>
      </header>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-40 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div
          className={`absolute inset-0 bg-black/40 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
        />
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          inert={!open}
          className={`absolute inset-y-0 left-0 flex w-[min(82vw,300px)] flex-col bg-rail px-3 py-4 transition-transform duration-200 ease-out ${
            open ? "translate-x-0 shadow-xl" : "-translate-x-full"
          }`}
        >
          <div className="mb-6 flex items-center justify-between pl-3">
            <Wordmark />
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-10 place-items-center rounded-md text-white hover:bg-rail-active"
            >
              <X className="size-5" aria-hidden="true" />
              <span className="sr-only">Close menu</span>
            </button>
          </div>
          <nav aria-label="Main">
            <NavList onNavigate={() => setOpen(false)} />
          </nav>
          <RailFooter user={user} planName={planName} />
        </div>
      </div>

      <main id="main" className="min-h-dvh min-w-0 bg-page px-4 py-6 sm:px-8 lg:px-10 lg:py-8">
        {children}
      </main>
    </div>
  );
}
