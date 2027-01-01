"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/context/ThemeContext";

/**
 * Accessible light/dark mode toggle button.
 * Uses CSS `dark:` visibility for icons so the correct icon renders immediately
 * without hydration mismatches or visual flashing.
 */
export default function ThemeToggle({ className = "" }) {
  const { toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle color theme"
      title="Toggle light/dark mode"
      className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-foreground-secondary transition-colors duration-150 hover:bg-surface-hover hover:text-foreground cursor-pointer ${className}`}
    >
      {/* Shown in light mode -> click switches to dark */}
      <Moon className="h-4 w-4 block dark:hidden" aria-hidden="true" />
      {/* Shown in dark mode -> click switches to light */}
      <Sun className="h-4 w-4 hidden dark:block" aria-hidden="true" />
    </button>
  );
}
