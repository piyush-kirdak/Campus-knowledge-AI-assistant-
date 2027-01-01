import crypto from "node:crypto";
import { APP_CONFIG } from "@/lib/constants";

export const AUTH_COOKIE_NAME = "campus_ai_token";
export const GOOGLE_STATE_COOKIE = "campus_ai_oauth_state";
export const GOOGLE_VERIFIER_COOKIE = "campus_ai_oauth_verifier";
export const GOOGLE_NONCE_COOKIE = "campus_ai_oauth_nonce";

export function getAppBaseUrl(request) {
  const configured = process.env.APP_URL?.trim();
  if (configured) {
    return configured.replace(/\/$/, "");
  }
  return new URL(request.url).origin.replace(/\/$/, "");
}

export function getOAuthTempCookieOptions() {
  return {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge: 600, // 10 minutes
  };
}

export function safeTimingEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getBackendUrl() {
  return (
    process.env.BACKEND_API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    APP_CONFIG.apiBaseUrl
  ).replace(/\/$/, "");
}

export function isSecureCookie() {
  const configured = (process.env.COOKIE_SECURE || "").trim().toLowerCase();
  if (configured === "true" || configured === "1") return true;
  if (configured === "false" || configured === "0") return false;
  return process.env.NODE_ENV === "production";
}

export function getAuthCookieOptions(rememberMe = true) {
  const expireMinutes = Number.parseInt(
    process.env.ACCESS_TOKEN_EXPIRE_MINUTES || "60",
    10
  );
  const maxAgeSeconds = Number.isFinite(expireMinutes)
    ? Math.max(60, expireMinutes * 60)
    : 3600;

  return {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: "lax",
    path: "/",
    // Session cookie when rememberMe is false; bounded by JWT expiry when true
    ...(rememberMe ? { maxAge: maxAgeSeconds } : {}),
  };
}

export function getGoogleOAuthStatus() {
  const hasClientId = Boolean(process.env.GOOGLE_CLIENT_ID?.trim());
  const hasClientSecret = Boolean(process.env.GOOGLE_CLIENT_SECRET?.trim());
  const hasAuthSecret = Boolean(process.env.AUTH_SECRET?.trim());
  const configured = hasClientId && hasClientSecret && hasAuthSecret;

  const missing = [];
  if (!hasClientId) missing.push("GOOGLE_CLIENT_ID");
  if (!hasClientSecret) missing.push("GOOGLE_CLIENT_SECRET");
  if (!hasAuthSecret) missing.push("AUTH_SECRET");

  return { configured, missing };
}

/**
 * Extracts a clean, user-friendly error message from FastAPI JSON errors.
 */
export function extractFastApiError(data, fallback) {
  if (!data) return fallback;
  if (typeof data.detail === "string" && data.detail.trim()) {
    return data.detail;
  }
  if (Array.isArray(data.detail) && data.detail.length > 0) {
    const first = data.detail[0];
    if (typeof first?.msg === "string") {
      return first.msg.replace(/^Value error,\s*/i, "");
    }
  }
  return fallback;
}
