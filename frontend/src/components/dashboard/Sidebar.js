"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bookmark,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Settings,
  X,
} from "lucide-react";
import Logo from "@/components/common/Logo";

const PRIMARY_NAV = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "AI Assistant", href: "/dashboard/chat", icon: MessageSquare },
  { label: "My Conversations", href: "/dashboard#recent-conversations", icon: History },
  { label: "Saved Answers", href: "/dashboard/saved", icon: Bookmark, soon: true },
  { label: "Documents", href: "/dashboard/documents", icon: FileText, soon: true },
];

const SECONDARY_NAV = [
  { label: "Settings", href: "/dashboard/settings", icon: Settings, soon: true },
];

/**
 * Navigation sidebar shared across all dashboard pages.
 * Renders as a fixed left rail on desktop and a slide-over drawer on mobile.
 */
export default function Sidebar({
  isOpen = false,
  onClose,
  onNotice,
  onLogout,
  isLoggingOut = false,
}) {
  const pathname = usePathname();

  // Allow closing the mobile drawer with the Escape key
  useEffect(() => {
    if (!isOpen) return;
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose?.();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  function handleNavClick(event, item) {
    if (item.soon) {
      event.preventDefault();
      onNotice?.(
        `${item.label} will be connected after backend persistence and authentication are set up.`
      );
    }
    onClose?.();
  }

  function handleLogout() {
    onClose?.();
    if (onLogout) {
      onLogout();
      return;
    }
    onNotice?.("Unable to log out right now.");
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-surface text-foreground">
      {/* Top Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
        <Logo size="sm" href="/" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-hover hover:text-foreground lg:hidden cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Main Navigation */}
      <nav
        className="flex-1 space-y-1 overflow-y-auto px-3 py-4"
        aria-label="Dashboard navigation"
      >
        <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
          Workspace
        </p>

        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon;
          const isActive = item.href === pathname;

          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={(event) => handleNavClick(event, item)}
              aria-current={isActive ? "page" : undefined}
              className={`group flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-accent-soft text-accent"
                  : "text-foreground-secondary hover:bg-surface-hover hover:text-foreground"
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? "text-accent"
                      : "text-muted group-hover:text-foreground"
                  }`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.soon && (
                <span className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted">
                  Soon
                </span>
              )}
            </Link>
          );
        })}

        <div className="pt-4">
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
            Preferences
          </p>

          {SECONDARY_NAV.map((item) => {
            const Icon = item.icon;
            const isActive = item.href === pathname;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={(event) => handleNavClick(event, item)}
                aria-current={isActive ? "page" : undefined}
                className={`group flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-accent-soft text-accent"
                    : "text-foreground-secondary hover:bg-surface-hover hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive
                        ? "text-accent"
                        : "text-muted group-hover:text-foreground"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.soon && (
                  <span className="rounded border border-border bg-background px-1.5 py-0.5 text-[10px] font-medium text-muted">
                    Soon
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom Logout Action */}
      <div className="shrink-0 border-t border-border p-3">
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground-secondary transition-colors hover:bg-surface-hover hover:text-danger cursor-pointer disabled:pointer-events-none disabled:opacity-60"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Static Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60 xl:w-64 lg:flex-col lg:border-r lg:border-border">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Backdrop + Panel */}
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Dashboard menu"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px] cursor-pointer"
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col border-r border-border shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
