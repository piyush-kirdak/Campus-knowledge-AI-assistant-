"use client";

import { useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  RotateCcw,
} from "lucide-react";
import SourceReferences from "@/components/chat/SourceReferences";

/**
 * Renders a single message bubble (user or AI assistant) in the chat thread.
 * Supports copy, regenerate, error display, and source citation cards.
 */
export default function ChatMessage({
  message,
  isLastAssistant = false,
  isLoading = false,
  onRegenerate,
}) {
  const [copied, setCopied] = useState(false);

  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] sm:max-w-xl">
          <div className="rounded-xl rounded-tr-sm bg-accent px-4 py-3 text-sm leading-relaxed text-accent-foreground shadow-sm whitespace-pre-wrap break-words">
            {message.content}
          </div>
          {message.createdAt && (
            <p className="mt-1 text-right text-[11px] text-muted">
              {message.createdAt}
            </p>
          )}
        </div>
      </div>
    );
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  return (
    <div className="flex items-start gap-3">
      {/* Assistant Avatar */}
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
          message.isError
            ? "border-danger/30 bg-danger/10 text-danger"
            : "border-border bg-accent-soft text-accent"
        }`}
        aria-hidden="true"
      >
        {message.isError ? (
          <AlertCircle className="h-4 w-4" />
        ) : (
          <BookOpen className="h-4 w-4" />
        )}
      </div>

      {/* Assistant Bubble + Sources + Actions */}
      <div className="min-w-0 max-w-[90%] flex-1 space-y-2.5 sm:max-w-2xl">
        <div
          className={`rounded-xl rounded-tl-sm border px-4 py-3.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
            message.isError
              ? "border-danger/30 bg-danger/5 text-foreground"
              : "border-border bg-surface text-foreground-secondary"
          }`}
        >
          {message.content}
        </div>

        {/* Source Citations */}
        {!message.isError && <SourceReferences sources={message.sources} />}

        {/* Action Toolbar */}
        <div className="flex flex-wrap items-center gap-1 pt-0.5">
          {!message.isError && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted transition-colors hover:bg-surface hover:text-foreground cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  <span className="text-success">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          )}

          {isLastAssistant && onRegenerate && (
            <button
              type="button"
              onClick={onRegenerate}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-muted transition-colors hover:bg-surface hover:text-foreground cursor-pointer disabled:pointer-events-none disabled:opacity-50"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{message.isError ? "Retry" : "Regenerate"}</span>
            </button>
          )}

          {message.createdAt && (
            <span className="ml-1 text-[11px] text-muted">
              {message.createdAt}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
