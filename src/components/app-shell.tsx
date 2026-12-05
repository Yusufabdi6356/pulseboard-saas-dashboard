"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CreditCard, LayoutDashboard, LogOut, Menu, Settings, Users, X } from "lucide-react";
import { logout } from "@/app/actions";
import { Wordmark } from "@/components/logo";
import { CONTAINER } from "@/components/page-header";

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

function useActive() {
  const pathname = usePathname();
  return (href: string) => pathname === href || pathname.startsWith(`${href}/`);
}

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
}

/** Desktop: white pill for the current page, glass pills for the rest. */
function PillNav() {
  const isActive = useActive();
  return (
    <ul className="flex flex-wrap gap-1.5 text-[14px] font-semibold">
      {NAV.map(({ href, label }) => {
        const active = isActive(href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-full px-4 transition-colors ${
                active ? "bg-white/95 text-[#2f24b8]" : "bg-white/12 text-white hover:bg-white/25"
              }`}
            >
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function DrawerNav({ onNavigate }: { onNavigate: () => void }) {
  const isActive = useActive();
  return (
    <ul className="space-y-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(href);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-full px-4 font-semibold transition-colors ${
                active ? "bg-white text-[#2f24b8]" : "text-white hover:bg-white/12"
              }`}
            >
              <Icon className="size-[18px]" aria-hidden="true" />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function LogoutButton({ className }: { className: string }) {
  return (
    <form action={logout}>
      <button type="submit" className={className}>
        <LogOut className="size-[18px]" aria-hidden="true" />
        Log out
      </button>
    </form>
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
    <div className="relative min-h-dvh">
      <a
        href="#main"
        className="sr-only z-50 rounded-full bg-white px-4 py-2 font-bold text-[#2f24b8] focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:inline-flex focus:min-h-11 focus:items-center"
      >
        Skip to content
      </a>

      {/* The header floats over the top of each page's gradient band. */}
      <header className="absolute inset-x-0 top-0 z-30 text-white [--focus:#fff]">
        <div className={`${CONTAINER} flex min-h-[76px] items-center justify-between gap-4 py-4 sm:min-h-[84px] sm:py-5`}>
          <Link href="/overview" aria-label="Pulseboard overview" className="inline-flex min-h-11 items-center rounded-xl">
            <Wordmark />
          </Link>

          <div className="hidden items-center gap-3 lg:flex">
            <nav aria-label="Main">
              <PillNav />
            </nav>
            <div data-testid="account" className="flex items-center gap-2 border-l border-white/30 pl-3">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-full bg-white/18 text-[12px] font-extrabold"
                aria-hidden="true"
              >
                {initials(user.name)}
              </span>
              <span className="hidden max-w-[22ch] truncate text-[13px] font-semibold xl:block" title={`${user.email}, ${planName} plan`}>
                {user.name}
              </span>
              <LogoutButton className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/12 px-4 text-[14px] font-semibold text-white transition-colors hover:bg-white/25" />
            </div>
          </div>

          <button
            ref={openRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="pb-glass grid size-11 place-items-center rounded-[14px] text-white hover:bg-white/25 lg:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
            <span className="sr-only">Open menu</span>
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      <div className={`fixed inset-0 z-40 lg:hidden ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div
          className={`absolute inset-0 bg-[#0b0820]/55 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
          onClick={() => setOpen(false)}
        />
        <div
          id="mobile-nav"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          inert={!open}
          className={`absolute inset-y-0 left-0 flex w-[min(84vw,320px)] flex-col rounded-r-[28px] bg-drawer px-4 py-4 text-white [--focus:#fff] transition-transform duration-200 ease-out ${
            open ? "translate-x-0 shadow-2xl" : "-translate-x-full"
          }`}
        >
          <div className="mb-6 flex items-center justify-between">
            <Wordmark />
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              className="grid size-11 place-items-center rounded-[14px] border border-white/30 text-white hover:bg-white/12"
            >
              <X className="size-5" aria-hidden="true" />
              <span className="sr-only">Close menu</span>
            </button>
          </div>
          <nav aria-label="Main">
            <DrawerNav onNavigate={() => setOpen(false)} />
          </nav>
          <div className="mt-auto space-y-4 border-t border-white/15 pt-4">
            <p className="px-1 text-[12px] leading-snug text-white/85">
              Fernway workspace, {planName} plan. Sample data for a fictional company.
            </p>
            <div className="flex items-center gap-3 px-1">
              <span
                className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-[12px] font-extrabold"
                aria-hidden="true"
              >
                {initials(user.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold">{user.name}</p>
                <p className="truncate text-[12px] text-white/85">{user.email}</p>
              </div>
            </div>
            <LogoutButton className="flex min-h-12 w-full items-center gap-3 rounded-full px-4 font-semibold text-white transition-colors hover:bg-white/12" />
          </div>
        </div>
      </div>

      <main id="main" className="min-h-dvh min-w-0 bg-page">
        {children}
      </main>
    </div>
  );
}
