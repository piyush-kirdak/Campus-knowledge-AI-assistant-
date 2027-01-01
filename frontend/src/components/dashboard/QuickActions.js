import Link from "next/link";
import {
  ArrowUpRight,
  Briefcase,
  CalendarCheck,
  ClipboardCheck,
  MessageSquarePlus,
} from "lucide-react";

const QUICK_ACTIONS = [
  {
    title: "Ask AI Assistant",
    description: "Start a new conversation about any college policy.",
    href: "/dashboard/chat",
    icon: MessageSquarePlus,
  },
  {
    title: "Attendance Rules",
    description: "Check minimum attendance and condonation policies.",
    href: `/dashboard/chat?q=${encodeURIComponent(
      "What is the minimum attendance requirement?"
    )}`,
    icon: CalendarCheck,
  },
  {
    title: "Exam Guidelines",
    description: "Review examination rules, grading, and instructions.",
    href: `/dashboard/chat?q=${encodeURIComponent(
      "Explain the examination rules."
    )}`,
    icon: ClipboardCheck,
  },
  {
    title: "Placement Eligibility",
    description: "Understand placement criteria and application rules.",
    href: `/dashboard/chat?q=${encodeURIComponent(
      "What are the placement eligibility criteria?"
    )}`,
    icon: Briefcase,
  },
];

/**
 * Grid of quick-launch cards linking directly to the AI Assistant with preset prompts.
 */
export default function QuickActions() {
  return (
    <section aria-labelledby="quick-actions-heading">
      <div className="mb-4 flex items-center justify-between">
        <h3
          id="quick-actions-heading"
          className="text-sm font-semibold text-foreground"
        >
          Quick Actions
        </h3>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {QUICK_ACTIONS.map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.title}
              href={action.href}
              className="group flex flex-col justify-between rounded-xl border border-border bg-surface-elevated p-5 shadow-sm transition-all duration-150 hover:border-border-strong hover:bg-surface/60"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-accent-soft text-accent">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 text-muted transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                    aria-hidden="true"
                  />
                </div>

                <h4 className="mt-4 text-sm font-semibold text-foreground">
                  {action.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {action.description}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
