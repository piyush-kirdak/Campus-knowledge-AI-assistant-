import Link from "next/link";
import { ArrowLeft, BookOpen, FileCheck2, ShieldCheck } from "lucide-react";
import Logo from "@/components/common/Logo";
import ThemeToggle from "@/components/common/ThemeToggle";
import { APP_CONFIG } from "@/lib/constants";

const AUTH_HIGHLIGHTS = [
  {
    title: "Institutional Policy Grounding",
    description:
      "Answers come from attendance, exam, placement, internship, and leave documents.",
    icon: BookOpen,
  },
  {
    title: "Exact Page Citations",
    description:
      "Every AI answer references the supporting source file and page number.",
    icon: FileCheck2,
  },
  {
    title: "Privacy-First Local RAG",
    description:
      "Built for a local FastAPI pipeline with ChromaDB, BM25, RRF, and Ollama.",
    icon: ShieldCheck,
  },
];

/**
 * Shared layout shell used by both Login and Sign Up pages.
 * Keeps visual hierarchy, branding, and theme controls identical across auth flows.
 */
export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-12">
      {/* Left Brand Panel (Desktop only) */}
      <aside className="hidden border-r border-border bg-surface lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-12">
        <div>
          <Logo size="md" href="/" />
        </div>

        <div className="my-12 max-w-md space-y-8">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-accent">
              Student Portal
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-foreground xl:text-3xl">
              {APP_CONFIG.tagline}
            </h2>
            <p className="text-sm leading-relaxed text-muted">
              Ask policy questions in plain English and save your most helpful
              answers for quick reference throughout the semester.
            </p>
          </div>

          <ul className="space-y-5">
            {AUTH_HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-elevated text-accent shadow-sm">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-foreground">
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
        </div>

        <p className="text-xs text-muted">
          &copy; {APP_CONFIG.copyrightYear} {APP_CONFIG.name}
        </p>
      </aside>

      {/* Right Form Panel */}
      <div className="flex min-h-screen flex-col lg:col-span-7">
        {/* Top Utility Bar */}
        <div className="flex items-center justify-between px-4 py-4 sm:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
          <ThemeToggle />
        </div>

        {/* Centered Auth Card Container */}
        <main className="flex flex-1 items-center justify-center px-4 pb-12 pt-4 sm:px-6">
          <div className="w-full max-w-[420px]">
            {/* Mobile Logo */}
            <div className="mb-7 flex justify-center lg:hidden">
              <Logo size="md" href="/" />
            </div>

            <div className="rounded-xl border border-border bg-surface-elevated p-6 shadow-sm sm:p-8">
              <div className="mb-6 space-y-1.5 text-center sm:text-left">
                <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                  {title}
                </h1>
                <p className="text-sm leading-relaxed text-muted">{subtitle}</p>
              </div>

              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
