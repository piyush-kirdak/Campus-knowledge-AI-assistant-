"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { checkBackendHealth } from "@/services/api";

const STATUS_META = {
  checking: {
    label: "Checking backend...",
    dotClass: "bg-muted animate-pulse",
  },
  ok: {
    label: "RAG Ready",
    dotClass: "bg-success",
  },
  starting: {
    label: "RAG Starting...",
    dotClass: "bg-warning animate-pulse",
  },
  offline: {
    label: "Backend Offline",
    dotClass: "bg-danger",
  },
};

/**
 * Displays live FastAPI backend health status from GET /api/health.
 * Click to re-check connectivity.
 */
export default function BackendStatusBadge() {
  const [status, setStatus] = useState("checking");
  const [detail, setDetail] = useState("Checking FastAPI backend status...");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const runCheck = useCallback(async () => {
    setIsRefreshing(true);
    const result = await checkBackendHealth();

    setStatus(result.status);
    if (result.ok) {
      setDetail("FastAPI RAG backend is connected and initialized.");
    } else if (result.status === "starting") {
      setDetail("FastAPI backend is running; RAG engine is still initializing.");
    } else {
      setDetail(result.error || "FastAPI backend is currently unreachable.");
    }
    setIsRefreshing(false);
  }, []);

  useEffect(() => {
    let active = true;

    checkBackendHealth().then((result) => {
      if (!active) return;
      setStatus(result.status);
      if (result.ok) {
        setDetail("FastAPI RAG backend is connected and initialized.");
      } else if (result.status === "starting") {
        setDetail(
          "FastAPI backend is running; RAG engine is still initializing."
        );
      } else {
        setDetail(result.error || "FastAPI backend is currently unreachable.");
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const meta = STATUS_META[status] || STATUS_META.offline;

  return (
    <button
      type="button"
      onClick={runCheck}
      title={`${detail} Click to refresh.`}
      aria-label={`Backend status: ${meta.label}. Click to refresh.`}
      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-1 text-[11px] font-medium text-foreground-secondary transition-colors hover:border-border-strong hover:text-foreground cursor-pointer"
    >
      <span
        className={`h-1.5 w-1.5 shrink-0 rounded-full ${meta.dotClass}`}
        aria-hidden="true"
      />
      <span className="hidden sm:inline">{meta.label}</span>
      <RefreshCw
        className={`h-3 w-3 text-muted ${isRefreshing ? "animate-spin" : ""}`}
        aria-hidden="true"
      />
    </button>
  );
}
