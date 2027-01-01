import crypto from "node:crypto";
import { connection, NextResponse } from "next/server";
import {
  getAppBaseUrl,
  getGoogleOAuthStatus,
  getOAuthTempCookieOptions,
  GOOGLE_NONCE_COOKIE,
  GOOGLE_STATE_COOKIE,
  GOOGLE_VERIFIER_COOKIE,
} from "@/lib/authConfig";

/**
 * Initiates Google OAuth 2.0 Authorization Code flow with PKCE, CSRF state, and OIDC nonce.
 * Redirects to Google's consent screen when credentials are configured, or cleanly back
 * to /login?oauth_error=not_configured when missing.
 */
export async function GET(request) {
  await connection();

  const status = getGoogleOAuthStatus();
  const baseUrl = getAppBaseUrl(request);

  if (!status.configured) {
    return NextResponse.redirect(`${baseUrl}/login?oauth_error=not_configured`);
  }

  // Generate cryptographic random values for CSRF state, OIDC nonce, and PKCE
  const state = crypto.randomBytes(32).toString("base64url");
  const nonce = crypto.randomBytes(32).toString("base64url");
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  const redirectUri = `${baseUrl}/api/auth/callback/google`;

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", process.env.GOOGLE_CLIENT_ID.trim());
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", state);
  googleAuthUrl.searchParams.set("nonce", nonce);
  googleAuthUrl.searchParams.set("code_challenge", codeChallenge);
  googleAuthUrl.searchParams.set("code_challenge_method", "S256");
  googleAuthUrl.searchParams.set("prompt", "select_account");

  const cookieOptions = getOAuthTempCookieOptions();
  const response = NextResponse.redirect(googleAuthUrl.toString());
  response.cookies.set(GOOGLE_STATE_COOKIE, state, cookieOptions);
  response.cookies.set(GOOGLE_VERIFIER_COOKIE, codeVerifier, cookieOptions);
  response.cookies.set(GOOGLE_NONCE_COOKIE, nonce, cookieOptions);

  return response;
}
