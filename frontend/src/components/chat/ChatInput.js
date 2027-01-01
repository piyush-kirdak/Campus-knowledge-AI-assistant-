"use client";

import { useEffect, useRef } from "react";
import { ArrowUp, Loader2 } from "lucide-react";
import { APP_CONFIG } from "@/lib/constants";

/**
 * Multiline auto-resizing chat composer.
 * Press Enter to send, Shift+Enter for a newline.
 */
export default function ChatInput({
  value,
  onChange,
  onSend,
  isLoading = false,
  disabled = false,
  placeholder = "Ask about attendance, exams, placements, internships, or leave policies...",
}) {
  const textareaRef = useRef(null);

  // Adjust height smoothly to fit multiline text up to a sensible max height
  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 160)}px`;
  }, [value]);

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (value.trim() && !isLoading && !disabled) {
        onSend();
      }
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (value.trim() && !isLoading && !disabled) {
      onSend();
    }
  }

  const canSend = value.trim().length > 0 && !isLoading && !disabled;

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-3xl px-4 pb-4 pt-2 sm:px-6"
    >
      <div className="flex items-end gap-2 rounded-xl border border-border bg-surface-elevated p-2 shadow-sm transition-colors focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25">
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={APP_CONFIG.maxQuestionLength}
          disabled={disabled}
          placeholder={placeholder}
          aria-label="Message Campus Knowledge AI"
          className="max-h-40 min-h-[40px] flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-relaxed text-foreground placeholder:text-muted/80 focus:outline-none disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send message"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground shadow-sm transition-colors hover:bg-accent-hover cursor-pointer disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <p className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[11px] text-muted">
        <span>
          Press <span className="font-medium text-foreground-secondary">Enter</span> to send ·{" "}
          <span className="font-medium text-foreground-secondary">Shift + Enter</span> for a new line.
          Answers are grounded in institutional documents.
        </span>
        {value.length >= 800 && (
          <span
            className={`shrink-0 font-mono ${
              value.length >= APP_CONFIG.maxQuestionLength
                ? "text-danger"
                : "text-warning"
            }`}
          >
            {value.length}/{APP_CONFIG.maxQuestionLength}
          </span>
        )}
      </p>
    </form>
  );
}
