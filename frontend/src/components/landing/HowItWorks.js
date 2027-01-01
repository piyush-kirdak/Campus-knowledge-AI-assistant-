import {
  Briefcase,
  CalendarCheck,
  ClipboardCheck,
  FileSearch,
  FileText,
  GraduationCap,
  MessageSquare,
} from "lucide-react";

const STEPS = [
  {
    number: "01",
    title: "Ask your question",
    description:
      "Type any question about college rules, eligibility criteria, or procedures naturally in the chat interface.",
    icon: MessageSquare,
  },
  {
    number: "02",
    title: "Hybrid document retrieval",
    description:
      "The RAG pipeline searches ChromaDB vectors and BM25 keyword indexes together, then merges top matches using RRF.",
    icon: FileSearch,
  },
  {
    number: "03",
    title: "Receive cited answers",
    description:
      "A local LLM generates a clear response grounded in retrieved excerpts and lists each source file and page number.",
    icon: FileText,
  },
];

const COVERED_TOPICS = [
  { label: "Attendance Policies", icon: CalendarCheck },
  { label: "Examination Rules", icon: ClipboardCheck },
  { label: "Placement Guidelines", icon: Briefcase },
  { label: "Internship Policies", icon: GraduationCap },
  { label: "Leave Policies", icon: FileText },
];

/**
 * How It Works section explaining the three-step RAG workflow and covered topics.
 */
export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-20 border-b border-border bg-background py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            How It Works
          </p>
          <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            From question to verified answer
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Every answer goes through a transparent retrieval pipeline backed by
            local embeddings and institutional policy documents.
          </p>
        </div>

        {/* 3-Step Workflow Cards */}
        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.number}
                className="relative rounded-xl border border-border bg-surface p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-accent">
                    STEP {step.number}
                  </span>
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground-secondary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                </div>

                <h3 className="mt-5 text-base font-semibold text-foreground">
                  {step.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Covered Campus Document Categories */}
        <div className="mt-12 rounded-xl border border-border bg-surface/60 px-5 py-6 sm:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-muted">
            Topics covered by institutional documents
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {COVERED_TOPICS.map((topic) => {
              const Icon = topic.icon;
              return (
                <span
                  key={topic.label}
                  className="inline-flex items-center gap-2 rounded-lg border border-border bg-surface-elevated px-3.5 py-2 text-sm font-medium text-foreground-secondary shadow-sm"
                >
                  <Icon
                    className="h-4 w-4 text-accent"
                    aria-hidden="true"
                  />
                  {topic.label}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
