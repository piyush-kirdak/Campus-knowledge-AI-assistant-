"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/**
 * Reusable password input with an accessible show/hide toggle and inline error state.
 */
export default function PasswordInput({
  id,
  name,
  label,
  value,
  onChange,
  placeholder = "Enter your password",
  autoComplete = "current-password",
  error = "",
  disabled = false,
  required = false,
  helperText = "",
}) {
  const [showPassword, setShowPassword] = useState(false);

  const errorId = error ? `${id}-error` : undefined;
  const helperId = helperText && !error ? `${id}-helper` : undefined;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-foreground"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          name={name}
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId || helperId}
          className={`h-10 w-full rounded-lg border bg-background px-3.5 pr-10 text-sm text-foreground placeholder:text-muted/80 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-60 ${
            error
              ? "border-danger focus:border-danger focus:ring-danger/25"
              : "border-border hover:border-border-strong focus:border-accent"
          }`}
        />

        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          disabled={disabled}
          aria-label={showPassword ? "Hide password" : "Show password"}
          aria-pressed={showPassword}
          className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-muted transition-colors hover:text-foreground cursor-pointer disabled:pointer-events-none disabled:opacity-50"
        >
          {showPassword ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs font-medium text-danger">
          {error}
        </p>
      ) : (
        helperText && (
          <p id={helperId} className="text-xs text-muted">
            {helperText}
          </p>
        )
      )}
    </div>
  );
}
