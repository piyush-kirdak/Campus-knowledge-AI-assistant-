import Link from "next/link";
import Logo from "@/components/common/Logo";
import { APP_CONFIG, FOOTER_SECTIONS } from "@/lib/constants";

/**
 * Shared footer for public pages with brand summary and grouped navigation links.
 */
export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <Logo size="md" href="/" />
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              {APP_CONFIG.description}
            </p>
            <p className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-2.5 py-1 text-xs font-medium text-muted">
              <span
                className="h-1.5 w-1.5 rounded-full bg-success"
                aria-hidden="true"
              />
              Grounded in verified institutional documents
            </p>
          </div>

          {/* Link Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            {FOOTER_SECTIONS.map((section) => (
              <div key={section.title}>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-foreground">
                  {section.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {section.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        href={link.href}
                        className="text-sm text-muted transition-colors duration-150 hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            &copy; {APP_CONFIG.copyrightYear} {APP_CONFIG.name}. Built for students &amp;
            academic teams.
          </p>
          <p>Powered by hybrid RAG search &amp; local LLMs</p>
        </div>
      </div>
    </footer>
  );
}
