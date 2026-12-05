"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { applyTheme, type Theme } from "@/lib/theme";

export function ThemeSwitch({ initial }: { initial: Theme }) {
  const [theme, setTheme] = useState<Theme>(initial);
  const dark = theme === "dark";
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-brand-wash text-brand-ink">
          {dark ? <Moon className="size-5" aria-hidden="true" /> : <Sun className="size-5" aria-hidden="true" />}
        </span>
        <div>
          <p id="dark-mode-label" className="font-bold">
            Dark mode
          </p>
          <p className="text-[13px] text-ink-3">Saved in this browser.</p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={dark}
        aria-labelledby="dark-mode-label"
        onClick={() => {
          const next: Theme = dark ? "light" : "dark";
          setTheme(next);
          applyTheme(next);
        }}
        className={`relative h-8 w-14 shrink-0 rounded-full transition-colors before:absolute before:-inset-1.5 before:content-[''] ${dark ? "bg-brand" : "bg-line-strong"}`}
      >
        <span
          className={`absolute top-1 left-1 size-6 rounded-full bg-white shadow transition-transform duration-200 ${dark ? "translate-x-6" : ""}`}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
