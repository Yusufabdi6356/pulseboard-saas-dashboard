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
        {dark ? <Moon className="size-5 text-ink-2" aria-hidden="true" /> : <Sun className="size-5 text-ink-2" aria-hidden="true" />}
        <div>
          <p id="dark-mode-label" className="font-medium">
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
        className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${dark ? "bg-brand" : "bg-line-strong"}`}
      >
        <span
          className={`absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform duration-200 ${dark ? "translate-x-5" : ""}`}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
