import Link from "next/link";
import {
  ArrowUpRight,
  FileCheck2,
  Lightbulb,
  Server,
} from "lucide-react";
import { APP_CONFIG, SUGGESTED_QUESTIONS } from "@/lib/constants";

const HELPFUL_INFO = [
  {
    title: "Source-Verified Responses",
    description:
      "Answers include the exact PDF filename and page number retrieved by the RAG pipeline.",
    icon: FileCheck2,
  },
  {
    title: "Ask Specific Questions",
    description:
      "Mention the policy area (attendance, exams, placements, leave) for the most accurate results.",
    icon: Lightbulb,
  },
  {
    title: "FastAPI Backend Target",
    description: `Configured for ${APP_CONFIG.apiBaseUrl} (GET /health, POST /ask).`,
    icon: Server,
  },
];

/**
 * Displays popular campus prompt topics and helpful platform tips.
 */
export default function PopularTopics() {
  return (
    <div className="space-y-5">
      {/* Popular Campus Topics */}
      <section
        aria-labelledby="popular-topics-heading"
        className="rounded-xl border border-border bg-surface-elevated p-5 shadow-sm"
      >
        <h3
          id="popular-topics-heading"
          className="text-sm font-semibold text-foreground"
        >
          Popular Campus Topics
        </h3>
        <p className="mt-0.5 text-xs text-muted">
          Click a question to launch it in the AI Assistant.
        </p>

        <ul className="mt-4 space-y-2">
          {SUGGESTED_QUESTIONS.map((question) => (
            <li key={question}>
              <Link
                href={`/dashboard/chat?q=${encodeURIComponent(question)}`}
                className="group flex items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2.5 text-xs font-medium text-foreground-secondary transition-colors hover:border-border-strong hover:bg-surface-hover hover:text-foreground"
              >
                <span className="leading-snug">{question}</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 text-muted group-hover:text-accent"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Helpful Information Cards */}
      <section
        id="helpful-info"
        aria-labelledby="helpful-info-heading"
        className="rounded-xl border border-border bg-surface-elevated p-5 shadow-sm"
      >
        <h3
          id="helpful-info-heading"
          className="text-sm font-semibold text-foreground"
        >
          Helpful Information
        </h3>

        <ul className="mt-4 space-y-3.5">
          {HELPFUL_INFO.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.title} className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-accent">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    {item.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
