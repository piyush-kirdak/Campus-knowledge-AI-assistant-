"use client";

import { useState } from "react";
import { Info, X } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";

/**
 * Client layout wrapper for /dashboard routes.
 * Manages mobile sidebar drawer state and inline notices for unconfigured actions.
 */
export default function DashboardShell({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState("");

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNotice={(message) => setNotice(message)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <DashboardHeader onOpenSidebar={() => setSidebarOpen(true)} />

        {/* Inline dismissible notice for features awaiting Auth.js / backend persistence */}
        {notice && (
          <div className="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
            <div
              role="status"
              className="flex items-start justify-between gap-3 rounded-lg border border-border-strong bg-surface px-4 py-3 text-xs leading-relaxed text-foreground-secondary"
            >
              <div className="flex items-start gap-2.5">
                <Info
                  className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                  aria-hidden="true"
                />
                <span>{notice}</span>
              </div>
              <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Dismiss notice"
                className="shrink-0 rounded p-0.5 text-muted transition-colors hover:bg-surface-hover hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
