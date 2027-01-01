/**
 * Authentication service layer prepared for future Auth.js / backend integration.
 *
 * IMPORTANT:
 * - No passwords are stored in localStorage, sessionStorage, or client state.
 * - These functions do NOT fake a successful login or fabricate user sessions.
 * - Once your Auth.js routes or FastAPI auth endpoints are ready, replace the
 *   placeholder returns below with real API / Auth.js calls.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates an email address format.
 */
export function isValidEmail(email) {
  return EMAIL_PATTERN.test(email.trim());
}

/**
 * Validates login form fields before sending a request.
 * Returns an object mapping field names to error messages.
 */
export function validateLoginForm({ email, password }) {
  const errors = {};

  if (!email.trim()) {
    errors.email = "College email is required.";
  } else if (!isValidEmail(email)) {
    errors.email = "Please enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  }

  return errors;
}

/**
 * Validates signup form fields before sending a request.
 * Returns an object mapping field names to error messages.
 */
export function validateSignupForm({
  fullName,
  email,
  password,
  confirmPassword,
  acceptedTerms,
}) {
  const errors = {};

  if (!fullName.trim()) {
    errors.fullName = "Full name is required.";
  } else if (fullName.trim().length < 2) {
    errors.fullName = "Full name must be at least 2 characters.";
  }

  if (!email.trim()) {
    errors.email = "College email is required.";
  } else if (!isValidEmail(email)) {
    errors.email = "Please enter a valid college email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters long.";
  }

  if (!confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  if (!acceptedTerms) {
    errors.acceptedTerms = "You must accept the Terms and Conditions to continue.";
  }

  return errors;
}

/**
 * Placeholder for email/password login.
 * Future integration: POST to your FastAPI auth endpoint or Auth.js Credentials provider.
 */
export async function signInWithEmail({ email, rememberMe }) {
  // Never log, store, or transmit passwords from mock code.
  void email;
  void rememberMe;

  return {
    ok: false,
    code: "AUTH_NOT_CONFIGURED",
    message:
      "Sign-in backend is not connected yet. Connect Auth.js or your FastAPI authentication endpoint in src/services/auth.js to enable login.",
  };
}

/**
 * Placeholder for student account registration.
 * Future integration: POST to your backend registration endpoint.
 */
export async function signUpWithEmail({ fullName, email }) {
  void fullName;
  void email;

  return {
    ok: false,
    code: "AUTH_NOT_CONFIGURED",
    message:
      "Registration backend is not connected yet. Connect your secure backend endpoint in src/services/auth.js to create real accounts.",
  };
}

/**
 * Placeholder for Google OAuth sign-in / sign-up.
 * Future integration: replace with Auth.js `signIn("google", { callbackUrl: "/dashboard" })`
 * once GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are configured on the server.
 */
export async function signInWithGoogle() {
  return {
    ok: false,
    code: "OAUTH_NOT_CONFIGURED",
    message:
      "Google OAuth is not configured yet. Add Auth.js with Google provider credentials on the server to enable Continue with Google.",
  };
}
