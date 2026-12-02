export const THEME_COOKIE = "pb_theme";
export type Theme = "light" | "dark";

/** Client-side: flip the class on <html> and remember the choice for server renders. */
export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax`;
}
