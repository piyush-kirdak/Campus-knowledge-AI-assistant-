"use client";

import { useState } from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import Button from "@/components/common/Button";
import PasswordInput from "@/components/auth/PasswordInput";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";
import {
  signInWithEmail,
  signInWithGoogle,
  validateLoginForm,
} from "@/services/auth";

/**
 * Student login form with client-side validation and Auth.js-ready handlers.
 * Displays honest inline status feedback while backend auth is not configured.
 */
export default function LoginForm() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    rememberMe: false,
  });
  const [errors, setErrors] = useState({});
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  function handleChange(event) {
    const { name, value, type, checked } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear that field's validation error as the user edits it
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (statusMessage) {
      setStatusMessage("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatusMessage("");

    const validationErrors = validateLoginForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const result = await signInWithEmail({
        email: formData.email,
        rememberMe: formData.rememberMe,
      });

      if (!result.ok) {
        setStatusMessage(result.message);
      }
    } catch {
      setStatusMessage("Unable to process sign-in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    setStatusMessage("");
    setIsGoogleLoading(true);

    try {
      const result = await signInWithGoogle();
      if (!result.ok) {
        setStatusMessage(result.message);
      }
    } catch {
      setStatusMessage("Unable to start Google sign-in right now.");
    } finally {
      setIsGoogleLoading(false);
    }
  }

  function handleForgotPassword() {
    setStatusMessage(
      "Password reset will be available once backend authentication is connected."
    );
  }

  return (
    <div className="space-y-5">
      {/* Inline Backend / Configuration Status Notice */}
      {statusMessage && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-lg border border-border-strong bg-surface p-3 text-xs leading-relaxed text-foreground-secondary"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Email / Password Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="login-email"
            className="block text-sm font-medium text-foreground"
          >
            College Email
          </label>
          <input
            id="login-email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@college.edu"
            autoComplete="email"
            disabled={isSubmitting || isGoogleLoading}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "login-email-error" : undefined}
            className={`h-10 w-full rounded-lg border bg-background px-3.5 text-sm text-foreground placeholder:text-muted/80 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-60 ${
              errors.email
                ? "border-danger focus:border-danger focus:ring-danger/25"
                : "border-border hover:border-border-strong focus:border-accent"
            }`}
          />
          {errors.email && (
            <p
              id="login-email-error"
              role="alert"
              className="text-xs font-medium text-danger"
            >
              {errors.email}
            </p>
          )}
        </div>

        <PasswordInput
          id="login-password"
          name="password"
          label="Password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password}
          disabled={isSubmitting || isGoogleLoading}
        />

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <label className="inline-flex items-center gap-2 text-xs text-foreground-secondary cursor-pointer select-none">
            <input
              type="checkbox"
              name="rememberMe"
              checked={formData.rememberMe}
              onChange={handleChange}
              disabled={isSubmitting || isGoogleLoading}
              className="h-4 w-4 rounded border-border-strong accent-accent cursor-pointer"
            />
            Remember me
          </label>

          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-xs font-medium text-accent transition-colors hover:text-accent-hover cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          loading={isSubmitting}
          disabled={isGoogleLoading}
        >
          Sign In
        </Button>
      </form>

      {/* Divider */}
      <div className="relative flex items-center py-0.5">
        <div className="grow border-t border-border" />
        <span className="mx-3 shrink-0 text-xs text-muted">or</span>
        <div className="grow border-t border-border" />
      </div>

      {/* Google OAuth Button */}
      <GoogleAuthButton
        label="Continue with Google"
        onClick={handleGoogleSignIn}
        loading={isGoogleLoading}
        disabled={isSubmitting}
      />

      {/* Footer Link to Sign Up */}
      <p className="text-center text-sm text-muted">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-medium text-accent transition-colors hover:text-accent-hover"
        >
          Create account
        </Link>
      </p>
    </div>
  );
}
