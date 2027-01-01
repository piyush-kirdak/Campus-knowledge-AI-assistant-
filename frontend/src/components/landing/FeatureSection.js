import {
  FileCheck2,
  SearchCheck,
  Sparkles,
  Zap,
} from "lucide-react";

const FEATURES = [
  {
    title: "Smart AI Assistance",
    description:
      "Ask questions in plain language and get clear, structured explanations tailored to college policies instead of dense legal text.",
    icon: Sparkles,
  },
  {
    title: "Instant Campus Information",
    description:
      "Quickly look up attendance thresholds, exam schedules, placement rules, internship processes, and leave procedures in one place.",
    icon: Zap,
  },
  {
    title: "Source-Based Answers",
    description:
      "Every response displays its supporting institutional document and page number so you can verify important rules with confidence.",
    icon: FileCheck2,
  },
  {
    title: "Intelligent Document Search",
    description:
      "Combines BM25 keyword search, semantic vector embeddings, and Reciprocal Rank Fusion (RRF) to surface the most relevant passages.",
    icon: SearchCheck,
  },
];

/**
 * Features section displaying the four core capabilities of Campus Knowledge AI.
 */
export default function FeatureSection() {
  return (
    <section
      id="features"
      className="scroll-mt-20 border-b border-border bg-surface/50 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Features
          </p>
          <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Built for accurate campus answers
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Designed around your institution&apos;s own documents so students get
            dependable answers instead of guesswork.
          </p>
        </div>

        {/* 2x2 Responsive Feature Grid */}
        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article
                key={feature.title}
                className="group rounded-xl border border-border bg-surface-elevated p-6 shadow-sm transition-all duration-200 hover:border-border-strong hover:shadow-md sm:p-7"
              >
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-accent-soft text-accent transition-colors group-hover:border-accent/30">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>

                <h3 className="mt-5 text-lg font-semibold text-foreground">
                  {feature.title}
                </h3>

                <p className="mt-2 text-sm leading-relaxed text-muted sm:text-[15px]">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
