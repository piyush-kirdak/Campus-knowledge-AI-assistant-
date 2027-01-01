"use client";

import { usePathname } from "next/navigation";
import { Menu, User } from "lucide-react";
import ThemeToggle from "@/components/common/ThemeToggle";

const PAGE_TITLES = {
  "/dashboard": "Dashboard",
  "/dashboard/chat": "AI Assistant",
};

function getInitials(name) {
  if (!name) return "";
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

/**
 * Top bar inside the dashboard workspace.
 * Displays mobile drawer trigger, page title, theme toggle, and authenticated user badge.
 */
export default function DashboardHeader({ user = null, onOpenSidebar }) {
  const pathname = usePathname();
  const title = PAGE_TITLES[pathname] || "Dashboard";
  const displayName = user?.full_name || "Student";
  const initials = getInitials(user?.full_name);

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

        <div
          className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-2.5 py-1.5"
          title={user?.email || displayName}
        >
          <span
            className="flex h-6 w-6 items-center justify-center rounded-md bg-accent-soft text-[11px] font-semibold text-accent"
            aria-hidden="true"
          >
            {initials || <User className="h-3.5 w-3.5" />}
          </span>
          <span className="hidden max-w-[140px] truncate text-xs font-medium text-foreground-secondary sm:inline">
            {displayName}
          </span>
        </div>
      </div>
    </header>
  );
}
