import { BookOpen } from "lucide-react";

/**
 * Subtle loading indicator displayed while the RAG backend generates an answer.
 */
export default function TypingIndicator() {
  return (
    <div
      className="flex items-start gap-3"
      role="status"
      aria-live="polite"
      aria-label="Generating response"
    >
      <div
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-accent-soft text-accent"
        aria-hidden="true"
      >
        <BookOpen className="h-4 w-4" />
      </div>

      <div className="inline-flex items-center gap-2 rounded-xl rounded-tl-sm border border-border bg-surface px-4 py-3 text-sm text-muted">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-accent/70 animate-bounce [animation-delay:-0.25s]" />
          <span className="h-1.5 w-1.5 rounded-full bg-accent/70 animate-bounce [animation-delay:-0.12s]" />
          <span className="h-1.5 w-1.5 rounded-full bg-accent/70 animate-bounce" />
        </span>
        <span className="text-xs">Searching campus documents...</span>
      </div>
    </div>
  );
}
