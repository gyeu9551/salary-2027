"use client";

import * as React from "react";
import { Icon } from "./icons";

export const THEME_KEY = "finboard.theme";

/** Inline, render-blocking script that sets the theme class before first paint. */
export const themeScript = `(function(){try{var k='${THEME_KEY}';var t=localStorage.getItem(k);var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.classList.toggle('dark',d);}catch(e){}})();`;

export function ThemeToggle({ className }: { className?: string }) {
  const [theme, setTheme] = React.useState<"light" | "dark">("light");
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    setTheme(document.documentElement.classList.contains("dark") ? "dark" : "light");
  }, []);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.classList.toggle("dark", next === "dark");
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* private mode — theme still applies for the session */
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={mounted ? `Switch to ${theme === "dark" ? "light" : "dark"} mode` : "Toggle colour theme"}
      title={mounted ? `Switch to ${theme === "dark" ? "light" : "dark"} mode` : "Toggle theme"}
      className={
        className ??
        "inline-flex h-9 w-9 items-center justify-center rounded-md border border-line bg-card text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
      }
    >
      {mounted ? <Icon name={theme === "dark" ? "sun" : "moon"} size={17} /> : <Icon name="moon" size={17} className="opacity-0" />}
    </button>
  );
}
