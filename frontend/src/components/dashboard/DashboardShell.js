"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Info, X } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { logout } from "@/services/auth";

/**
 * Client layout wrapper for /dashboard routes.
 * Manages mobile sidebar drawer state, logout action, and floating notices.
 */
export default function DashboardShell({ user = null, children }) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      await logout();
      router.push("/login");
      router.refresh();
    } catch {
      setNotice("Unable to complete logout. Please try again.");
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNotice={(message) => setNotice(message)}
        onLogout={handleLogout}
        isLoggingOut={isLoggingOut}
      />

      <div className="flex min-h-screen flex-col lg:pl-60 xl:pl-64">
        <DashboardHeader
          user={user}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="flex-1">{children}</main>

        {/* Floating dismissible notice so /dashboard/chat height stays locked */}
        {notice && (
          <div className="fixed bottom-4 left-4 right-4 z-40 sm:left-auto sm:right-6 sm:w-full sm:max-w-sm">
            <div
              role="status"
              style={{ boxShadow: "var(--shadow-md)" }}
              className="flex items-start justify-between gap-3 rounded-xl border border-border-strong bg-surface-elevated px-4 py-3 text-xs leading-relaxed text-foreground-secondary"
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
      </div>
    </div>
  );
}
