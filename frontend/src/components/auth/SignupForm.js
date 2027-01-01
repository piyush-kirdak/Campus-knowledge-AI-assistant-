"use client";

import { useState } from "react";
import Link from "next/link";
import { Info } from "lucide-react";
import Button from "@/components/common/Button";
import PasswordInput from "@/components/auth/PasswordInput";
import GoogleAuthButton from "@/components/auth/GoogleAuthButton";
import {
  signInWithGoogle,
  signUpWithEmail,
  validateSignupForm,
} from "@/services/auth";

/**
 * Student registration form with client-side validation and Auth.js-ready handlers.
 * Never stores passwords in localStorage or simulates fake accounts.
 */
export default function SignupForm() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    acceptedTerms: false,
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

    const validationErrors = validateSignupForm(formData);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const result = await signUpWithEmail({
        fullName: formData.fullName,
        email: formData.email,
      });

      if (!result.ok) {
        setStatusMessage(result.message);
      }
    } catch {
      setStatusMessage(
        "Unable to process registration right now. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignUp() {
    setStatusMessage("");
    setIsGoogleLoading(true);

    try {
      const result = await signInWithGoogle();
      if (!result.ok) {
        setStatusMessage(result.message);
      }
    } catch {
      setStatusMessage("Unable to start Google sign-up right now.");
    } finally {
      setIsGoogleLoading(false);
    }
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

      {/* Registration Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Full Name */}
        <div className="space-y-1.5">
          <label
            htmlFor="signup-name"
            className="block text-sm font-medium text-foreground"
          >
            Full Name
          </label>
          <input
            id="signup-name"
            name="fullName"
            type="text"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="e.g. Aarav Sharma"
            autoComplete="name"
            disabled={isSubmitting || isGoogleLoading}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? "signup-name-error" : undefined}
            className={`h-10 w-full rounded-lg border bg-background px-3.5 text-sm text-foreground placeholder:text-muted/80 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-60 ${
              errors.fullName
                ? "border-danger focus:border-danger focus:ring-danger/25"
                : "border-border hover:border-border-strong focus:border-accent"
            }`}
          />
          {errors.fullName && (
            <p
              id="signup-name-error"
              role="alert"
              className="text-xs font-medium text-danger"
            >
              {errors.fullName}
            </p>
          )}
        </div>

        {/* College Email */}
        <div className="space-y-1.5">
          <label
            htmlFor="signup-email"
            className="block text-sm font-medium text-foreground"
          >
            College Email
          </label>
          <input
            id="signup-email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="you@college.edu"
            autoComplete="email"
            disabled={isSubmitting || isGoogleLoading}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "signup-email-error" : undefined}
            className={`h-10 w-full rounded-lg border bg-background px-3.5 text-sm text-foreground placeholder:text-muted/80 transition-colors focus:outline-none focus:ring-2 focus:ring-accent/30 disabled:cursor-not-allowed disabled:opacity-60 ${
              errors.email
                ? "border-danger focus:border-danger focus:ring-danger/25"
                : "border-border hover:border-border-strong focus:border-accent"
            }`}
          />
          {errors.email && (
            <p
              id="signup-email-error"
              role="alert"
              className="text-xs font-medium text-danger"
            >
              {errors.email}
            </p>
          )}
        </div>

        {/* Password */}
        <PasswordInput
          id="signup-password"
          name="password"
          label="Password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Create a strong password"
          autoComplete="new-password"
          helperText="Use at least 8 characters."
          error={errors.password}
          disabled={isSubmitting || isGoogleLoading}
        />

        {/* Confirm Password */}
        <PasswordInput
          id="signup-confirm-password"
          name="confirmPassword"
          label="Confirm Password"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          error={errors.confirmPassword}
          disabled={isSubmitting || isGoogleLoading}
        />

        {/* Terms & Conditions */}
        <div className="space-y-1.5 pt-0.5">
          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-foreground-secondary cursor-pointer select-none">
            <input
              type="checkbox"
              name="acceptedTerms"
              checked={formData.acceptedTerms}
              onChange={handleChange}
              disabled={isSubmitting || isGoogleLoading}
              aria-invalid={Boolean(errors.acceptedTerms)}
              aria-describedby={
                errors.acceptedTerms ? "signup-terms-error" : undefined
              }
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-border-strong accent-accent cursor-pointer"
            />
            <span>
              I agree to the{" "}
              <span className="font-medium text-foreground underline decoration-border-strong underline-offset-2">
                Terms and Conditions
              </span>{" "}
              and{" "}
              <span className="font-medium text-foreground underline decoration-border-strong underline-offset-2">
                Privacy Policy
              </span>
              .
            </span>
          </label>
          {errors.acceptedTerms && (
            <p
              id="signup-terms-error"
              role="alert"
              className="text-xs font-medium text-danger"
            >
              {errors.acceptedTerms}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          loading={isSubmitting}
          disabled={isGoogleLoading}
        >
          Create Account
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
        label="Sign up with Google"
        onClick={handleGoogleSignUp}
        loading={isGoogleLoading}
        disabled={isSubmitting}
      />

      {/* Footer Link to Sign In */}
      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-accent transition-colors hover:text-accent-hover"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
