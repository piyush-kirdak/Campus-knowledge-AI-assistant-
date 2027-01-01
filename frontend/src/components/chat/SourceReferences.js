"use client";

import { useState } from "react";
import { FileText } from "lucide-react";

/**
 * Renders clickable-looking source citation cards beneath an AI answer.
 * Document opening/preview will be implemented in a later update.
 */
export default function SourceReferences({ sources = [] }) {
  const [selectedNotice, setSelectedNotice] = useState("");

  if (!Array.isArray(sources) || sources.length === 0) {
    return null;
  }

  function handleSourceClick(source) {
    const pageLabel =
      source.page !== undefined && source.page !== null
        ? ` (Page ${source.page})`
        : "";
    setSelectedNotice(
      `Document preview for ${source.document}${pageLabel} will be connected in a future update.`
    );
  }

  return (
    <div className="space-y-2 pt-1">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
        Sources
      </p>

      <div className="flex flex-wrap gap-2">
        {sources.map((source, index) => (
          <button
            key={`${source.document}-${source.page ?? index}`}
            type="button"
            onClick={() => handleSourceClick(source)}
            className="group inline-flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-left text-xs shadow-sm transition-colors duration-150 hover:border-accent/40 hover:bg-surface-hover cursor-pointer"
          >
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate font-medium text-foreground">
                Source: {source.document}
              </span>
              {source.page !== undefined && source.page !== null && (
                <span className="block text-[11px] text-muted">
                  Page: {source.page}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>

      {selectedNotice && (
        <p role="status" className="text-[11px] text-muted">
          {selectedNotice}
        </p>
      )}
    </div>
  );
}
