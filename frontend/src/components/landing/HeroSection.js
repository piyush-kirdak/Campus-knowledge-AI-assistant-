import { ArrowRight, BookOpen, FileText, Sparkles } from "lucide-react";
import Button from "@/components/common/Button";

/**
 * Hero section for the Campus Knowledge AI landing page.
 * Features the main headline, description, CTAs, and an illustrative preview card.
 */
export default function HeroSection() {
  return (
    <section className="relative overflow-hidden border-b border-border bg-background">
      {/* Subtle decorative radial highlight for depth (works in light & dark mode) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 mx-auto h-96 max-w-4xl rounded-full bg-accent/8 blur-3xl dark:bg-accent/12"
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24 lg:px-8 lg:pb-24">
        {/* Centered Hero Copy */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1 text-xs font-medium text-foreground-secondary shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Powered by Hybrid RAG &amp; Institutional Documents
          </div>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.5rem] lg:leading-[1.1]">
            Your Campus Knowledge, One Intelligent Assistant.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Stop digging through dozens of PDFs. Ask questions about attendance
            requirements, examination rules, placements, internships, and leave
            policies — and receive clear answers backed by exact source citations.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              href="/signup"
              variant="primary"
              size="lg"
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="w-full sm:w-auto"
            >
              Get Started
            </Button>
            <Button
              href="#features"
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              Explore Features
            </Button>
          </div>
        </div>

        {/* Illustrative Product Preview Window */}
        <div className="mx-auto mt-14 max-w-4xl">
          <div
            className="overflow-hidden rounded-xl border border-border bg-surface-elevated"
            style={{ boxShadow: "var(--shadow-md)" }}
          >
            {/* Preview Top Bar */}
            <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
                <span className="ml-2 text-xs font-medium text-muted">
                  Assistant Preview
                </span>
              </div>
              <span className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted">
                Sample Conversation
              </span>
            </div>

            {/* Preview Conversation Body */}
            <div className="space-y-5 p-5 sm:p-7">
              {/* Sample Student Question */}
              <div className="flex justify-end">
                <div className="max-w-lg rounded-xl rounded-tr-sm bg-accent px-4 py-3 text-sm text-accent-foreground shadow-sm">
                  What is the minimum attendance requirement to appear for
                  semester examinations?
                </div>
              </div>

              {/* Sample Assistant Response */}
              <div className="flex items-start gap-3">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-accent-soft text-accent"
                  aria-hidden="true"
                >
                  <BookOpen className="h-4 w-4" />
                </div>

                <div className="min-w-0 flex-1 space-y-3">
                  <div className="rounded-xl rounded-tl-sm border border-border bg-surface px-4 py-3.5 text-sm leading-relaxed text-foreground-secondary">
                    <p>
                      According to institutional guidelines, students should
                      refer to the official attendance threshold published in
                      the handbook for exam eligibility, including rules for
                      medical exemptions and condonation requests.
                    </p>
                  </div>

                  {/* Sample Source Citation Chips */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-muted">
                      Sources:
                    </span>
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-foreground-secondary">
                      <FileText
                        className="h-3.5 w-3.5 text-accent"
                        aria-hidden="true"
                      />
                      <span className="font-medium text-foreground">
                        attendance_policy.pdf
                      </span>
                      <span className="text-muted">· Page 3</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-muted">
            Illustrative UI preview — live answers are generated directly from
            your college documents via the FastAPI RAG backend.
          </p>
        </div>
      </div>
    </section>
  );
}
