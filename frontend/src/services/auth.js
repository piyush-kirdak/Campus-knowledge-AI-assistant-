/**
 * Frontend authentication service layer.
 *
 * Security design:
 * - Communicates with same-origin Next.js API routes (/api/auth/*).
 * - Raw JWT tokens are stored strictly in HttpOnly cookies set by the server
 *   and are never stored in localStorage, sessionStorage, or exposed to JS.
 * - Passwords are never logged or stored client-side.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UPPER_RE = /[A-Z]/;
const LOWER_RE = /[a-z]/;
const DIGIT_RE = /\d/;

export function isValidEmail(email) {
  return EMAIL_PATTERN.test(email.trim());
}

/**
 * Validates login form fields before making an API request.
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
 * Validates signup form fields against the backend password policy.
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
  } else if (!UPPER_RE.test(password)) {
    errors.password = "Password must include at least one uppercase letter.";
  } else if (!LOWER_RE.test(password)) {
    errors.password = "Password must include at least one lowercase letter.";
  } else if (!DIGIT_RE.test(password)) {
    errors.password = "Password must include at least one number.";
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
 * Registers a new local user via /api/auth/signup -> FastAPI POST /auth/signup.
 */
export async function signup({ fullName, email, password, confirmPassword }) {
  try {
    const response = await fetch("/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        full_name: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        confirm_password: confirmPassword,
      }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        message: data?.detail || "Unable to create account. Please try again.",
        errors: data?.errors || [],
      };
    }

    return {
      ok: true,
      user: data?.user || null,
      message: "Account created successfully. Redirecting to sign in...",
    };
  } catch {
    return {
      ok: false,
      status: 0,
      message: "Network error while creating your account. Please try again.",
      errors: [],
    };
  }
}

/**
 * Authenticates a user via /api/auth/login -> FastAPI POST /auth/login.
 * On success, the server sets an HttpOnly cookie containing the JWT.
 */
export async function login({ email, password, rememberMe = false }) {
  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
        rememberMe,
      }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        message: data?.detail || "Invalid email or password.",
      };
    }

    return {
      ok: true,
      user: data?.user || null,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      message: "Network error while signing in. Please try again.",
    };
  }
}

/**
 * Fetches the authenticated user via /api/auth/me -> FastAPI GET /auth/me.
 */
export async function getCurrentUser() {
  try {
    const response = await fetch("/api/auth/me", {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json().catch(() => null);
    return data?.user || null;
  } catch {
    return null;
  }
}

/**
 * Ends the current browser session by clearing the HttpOnly auth cookie.
 */
export async function logout() {
  try {
    const response = await fetch("/api/auth/logout", {
      method: "POST",
      headers: { Accept: "application/json" },
    });
    const data = await response.json().catch(() => null);
    return {
      ok: response.ok,
      message:
        data?.message ||
        "Logged out of this browser session.",
    };
  } catch {
    return {
      ok: false,
      message: "Unable to complete logout request. Please try again.",
    };
  }
}

/**
 * Checks whether Google OAuth credentials are configured on the server.
 */
export async function getGoogleAuthStatus() {
  try {
    const response = await fetch("/api/auth/google/status", {
      method: "GET",
      cache: "no-store",
    });
    if (!response.ok) {
      return { configured: false, missing: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "AUTH_SECRET"] };
    }
    return await response.json();
  } catch {
    return { configured: false, missing: ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "AUTH_SECRET"] };
  }
}

/**
 * Starts Google OAuth 2.0 sign-in if server credentials are configured.
 * Otherwise returns an honest error listing the missing environment variables.
 */
export async function signInWithGoogle() {
  const status = await getGoogleAuthStatus();

  if (!status.configured) {
    const missingText = status.missing?.length
      ? ` Missing: ${status.missing.join(", ")}.`
      : "";
    return {
      ok: false,
      code: "OAUTH_NOT_CONFIGURED",
      message: `Google OAuth is not configured yet.${missingText} Add these values to frontend/.env.local and backend .env, then restart both servers.`,
    };
  }

  // Full browser navigation is required so the 302 redirect to Google OAuth succeeds
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.assign("/api/auth/google");
  return { ok: true, redirecting: true };
}

const OAUTH_ERROR_MESSAGES = {
  not_configured:
    "Google OAuth is not configured yet. Add GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and AUTH_SECRET to both .env files and restart both servers.",
  cancelled: "Google sign-in was cancelled.",
  invalid_state:
    "Google sign-in security check failed or expired. Please try again.",
  token_failed:
    "Could not verify your Google identity. Check your OAuth credentials and redirect URI.",
  unverified_email:
    "Your Google account email must be verified before signing in.",
  account_exists:
    "An account with this email already exists using password login. Please sign in with your email and password.",
  backend_error:
    "Google sign-in succeeded, but syncing with the backend failed. Ensure FastAPI is running and AUTH_SECRET matches in both .env files.",
  google_error: "Google returned an error during sign-in. Please try again.",
};

export function getOAuthErrorMessage(code) {
  if (!code) return "";
  return OAUTH_ERROR_MESSAGES[code] || OAUTH_ERROR_MESSAGES.google_error;
}
