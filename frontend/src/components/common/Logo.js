import Link from "next/link";
import { APP_CONFIG } from "@/lib/constants";

const SIZE_STYLES = {
  sm: { icon: "h-7 w-7", text: "text-sm", gap: "gap-2" },
  md: { icon: "h-8 w-8", text: "text-base", gap: "gap-2.5" },
  lg: { icon: "h-10 w-10", text: "text-xl", gap: "gap-3" },
};

/**
 * Reusable Campus Knowledge AI brand logo.
 * Combines a minimal academic book emblem and an AI spark mark.
 */
export default function Logo({
  size = "md",
  href = "/",
  showText = true,
  className = "",
}) {
  const styles = SIZE_STYLES[size] || SIZE_STYLES.md;

  const content = (
    <span className={`inline-flex items-center ${styles.gap} ${className}`}>
      <span
        className={`${styles.icon} shrink-0 inline-flex items-center justify-center rounded-lg bg-accent text-accent-foreground shadow-sm`}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-[62%] w-[62%]"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Open book representing institutional knowledge */}
          <path d="M2 6.5A2.5 2.5 0 0 1 4.5 4H12v16H4.5A2.5 2.5 0 0 1 2 17.5v-11Z" />
          <path d="M22 6.5A2.5 2.5 0 0 0 19.5 4H12v16h7.5a2.5 2.5 0 0 0 2.5-2.5v-11Z" />
          {/* Minimal AI diamond spark above center */}
          <circle cx="12" cy="9.5" r="1.2" fill="currentColor" stroke="none" />
        </svg>
      </span>

      {showText && (
        <span
          className={`${styles.text} font-semibold tracking-tight text-foreground whitespace-nowrap`}
        >
          {APP_CONFIG.name}
        </span>
      )}
    </span>
  );

  if (!href) {
    return content;
  }

  return (
    <Link
      href={href}
      className="inline-flex items-center rounded-lg focus-visible:outline-offset-4"
      aria-label={`${APP_CONFIG.name} Home`}
    >
      {content}
    </Link>
  );
}
