"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import Button from "@/components/common/Button";

/**
 * Dashboard welcome hero with a quick question/search bar that routes to the AI Assistant.
 */
export default function WelcomeSection() {
  const router = useRouter();
  const [question, setQuestion] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = question.trim();
    if (!trimmed) {
      router.push("/dashboard/chat");
      return;
    }
    router.push(`/dashboard/chat?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <section className="rounded-xl border border-border bg-surface-elevated p-6 shadow-sm sm:p-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Student Workspace
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Welcome to Campus Knowledge AI
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[15px]">
          Ask a question about attendance rules, examination guidelines,
          placements, internships, or leave policies to get grounded answers
          from institutional documents.
        </p>
      </div>

      {/* Ask AI Search Form */}
      <form
        onSubmit={handleSubmit}
        className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask a campus question (e.g., What is the minimum attendance requirement?)"
            aria-label="Ask a campus question"
            className="h-11 w-full rounded-lg border border-border bg-background pl-10 pr-4 text-sm text-foreground placeholder:text-muted/80 transition-colors hover:border-border-strong focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          rightIcon={<ArrowRight className="h-4 w-4" />}
          className="sm:shrink-0"
        >
          Ask AI
        </Button>
      </form>
    </section>
  );
}
