import { ArrowUpRight } from "lucide-react";
import { SUGGESTED_QUESTIONS } from "@/lib/constants";

/**
 * Clickable prompt suggestions displayed on the empty chat welcome screen.
 */
export default function SuggestedQuestions({ onSelect, disabled = false }) {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2">
      {SUGGESTED_QUESTIONS.map((question, index) => (
        <button
          key={question}
          type="button"
          disabled={disabled}
          onClick={() => onSelect(question)}
          className={`group flex items-start justify-between gap-3 rounded-xl border border-border bg-surface-elevated p-3.5 text-left text-sm text-foreground-secondary shadow-sm transition-all duration-150 hover:border-border-strong hover:bg-surface hover:text-foreground cursor-pointer disabled:pointer-events-none disabled:opacity-60 ${
            index === SUGGESTED_QUESTIONS.length - 1 &&
            SUGGESTED_QUESTIONS.length % 2 === 1
              ? "sm:col-span-2"
              : ""
          }`}
        >
          <span className="leading-snug">{question}</span>
          <ArrowUpRight
            className="mt-0.5 h-4 w-4 shrink-0 text-muted transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
            aria-hidden="true"
          />
        </button>
      ))}
    </div>
  );
}
