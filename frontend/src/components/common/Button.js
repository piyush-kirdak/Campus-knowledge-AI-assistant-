import Link from "next/link";
import { Loader2 } from "lucide-react";

const VARIANT_STYLES = {
  primary:
    "bg-accent text-accent-foreground hover:bg-accent-hover shadow-sm border border-transparent",
  secondary:
    "bg-surface text-foreground hover:bg-surface-hover border border-border",
  outline:
    "bg-transparent text-foreground hover:bg-surface border border-border-strong",
  ghost:
    "bg-transparent text-foreground-secondary hover:text-foreground hover:bg-surface border border-transparent",
  danger:
    "bg-danger text-white hover:bg-danger-hover shadow-sm border border-transparent",
};

const SIZE_STYLES = {
  sm: "h-9 px-3.5 text-sm gap-1.5 rounded-lg",
  md: "h-10 px-4 text-sm gap-2 rounded-lg",
  lg: "h-11 px-5 text-base gap-2 rounded-lg",
};

/**
 * Reusable Button component.
 * Pass `href` to render as a Next.js Link with matching button styling.
 */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  href,
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon = null,
  rightIcon = null,
  type = "button",
  className = "",
  ...rest
}) {
  const isDisabled = disabled || loading;

  const classes = [
    "inline-flex items-center justify-center font-medium transition-colors duration-150 cursor-pointer select-none whitespace-nowrap",
    VARIANT_STYLES[variant] || VARIANT_STYLES.primary,
    SIZE_STYLES[size] || SIZE_STYLES.md,
    fullWidth ? "w-full" : "",
    isDisabled ? "opacity-60 pointer-events-none" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>
      )}
      <span>{children}</span>
      {!loading && rightIcon && (
        <span className="shrink-0 flex items-center">{rightIcon}</span>
      )}
    </>
  );

  if (href && !isDisabled) {
    return (
      <Link href={href} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={classes}
      {...rest}
    >
      {content}
    </button>
  );
}
