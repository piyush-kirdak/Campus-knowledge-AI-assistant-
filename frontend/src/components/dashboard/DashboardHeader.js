"use client";

import { usePathname } from "next/navigation";
import { Menu, User } from "lucide-react";
import ThemeToggle from "@/components/common/ThemeToggle";

const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/dashboard/chat": "AI Assistant",
};

/**
 * Top bar inside the dashboard workspace.
 * Provides the mobile drawer trigger, current route title, theme toggle, and account badge.
 */
export default function DashboardHeader({ onOpenSidebar }) {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] || "Dashboard";

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground-secondary transition-colors hover:bg-surface-hover hover:text-foreground lg:hidden cursor-pointer"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>

        <h1 className="truncate text-base font-semibold tracking-tight text-foreground sm:text-lg">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <ThemeToggle />

        {/* Honest preview indicator until Auth.js session data is connected */}
        <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5">
          <span
            className="flex h-6 w-6 items-center justify-center rounded-md bg-accent-soft text-accent"
            aria-hidden="true"
          >
            <User className="h-3.5 w-3.5" />
          </span>
          <span className="hidden text-xs font-medium text-foreground-secondary sm:inline">
            Student Preview
          </span>
        </div>
      </div>
    </header>
  );
}
