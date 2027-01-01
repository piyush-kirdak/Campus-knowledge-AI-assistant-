import { cookies } from "next/headers";
import { connection, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  getAppBaseUrl,
  getAuthCookieOptions,
  getBackendUrl,
  getGoogleOAuthStatus,
  GOOGLE_NONCE_COOKIE,
  GOOGLE_STATE_COOKIE,
  GOOGLE_VERIFIER_COOKIE,
  isSecureCookie,
  safeTimingEqual,
} from "@/lib/authConfig";

const VALID_GOOGLE_ISSUERS = new Set([
  "https://accounts.google.com",
  "accounts.google.com",
]);

function clearTempOAuthCookies(response) {
  const clearOptions = {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  };
  response.cookies.set(GOOGLE_STATE_COOKIE, "", clearOptions);
  response.cookies.set(GOOGLE_VERIFIER_COOKIE, "", clearOptions);
  response.cookies.set(GOOGLE_NONCE_COOKIE, "", clearOptions);
  return response;
}

function redirectWithError(baseUrl, code) {
  return clearTempOAuthCookies(
    NextResponse.redirect(`${baseUrl}/login?oauth_error=${encodeURIComponent(code)}`)
  );
}

/**
 * Handles Google OAuth 2.0 callback:
 * 1. Validates CSRF state and PKCE verifier cookies.
 * 2. Exchanges authorization code for Google tokens server-side.
 * 3. Verifies ID token claims (audience, issuer, expiry, nonce, email_verified).
 * 4. Syncs verified user with FastAPI POST /auth/oauth/google using X-Internal-Auth-Secret.
 * 5. Stores FastAPI JWT inside the HttpOnly campus_ai_token cookie and redirects to /dashboard.
 */
export async function GET(request) {
  await connection();

  const baseUrl = getAppBaseUrl(request);
  const status = getGoogleOAuthStatus();

  if (!status.configured) {
    return redirectWithError(baseUrl, "not_configured");
  }

  const url = new URL(request.url);
  const googleError = url.searchParams.get("error");
  if (googleError) {
    return redirectWithError(
      baseUrl,
      googleError === "access_denied" ? "cancelled" : "google_error"
    );
  }

  const code = url.searchParams.get("code") || "";
  const state = url.searchParams.get("state") || "";

  const cookieStore = await cookies();
  const storedState = cookieStore.get(GOOGLE_STATE_COOKIE)?.value || "";
  const codeVerifier = cookieStore.get(GOOGLE_VERIFIER_COOKIE)?.value || "";
  const storedNonce = cookieStore.get(GOOGLE_NONCE_COOKIE)?.value || "";

  if (!code || !state || !storedState || !codeVerifier || !storedNonce) {
    return redirectWithError(baseUrl, "invalid_state");
  }

  if (!safeTimingEqual(state, storedState)) {
    return redirectWithError(baseUrl, "invalid_state");
  }

  const clientId = process.env.GOOGLE_CLIENT_ID.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET.trim();
  const authSecret = process.env.AUTH_SECRET.trim();
  const redirectUri = `${baseUrl}/api/auth/callback/google`;

  // Step 2: Exchange authorization code + PKCE verifier with Google
  let tokenData;
  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
        code_verifier: codeVerifier,
      }).toString(),
      cache: "no-store",
    });

    tokenData = await tokenResponse.json().catch(() => null);
    if (!tokenResponse.ok || !tokenData?.id_token) {
      return redirectWithError(baseUrl, "token_failed");
    }
  } catch {
    return redirectWithError(baseUrl, "token_failed");
  }

  // Step 3: Verify Google ID token signature and claims via Google's tokeninfo endpoint
  let claims;
  try {
    const verifyUrl = new URL("https://oauth2.googleapis.com/tokeninfo");
    verifyUrl.searchParams.set("id_token", tokenData.id_token);

    const verifyResponse = await fetch(verifyUrl.toString(), {
      method: "GET",
      cache: "no-store",
    });
    claims = await verifyResponse.json().catch(() => null);

    if (!verifyResponse.ok || !claims) {
      return redirectWithError(baseUrl, "token_failed");
    }
  } catch {
    return redirectWithError(baseUrl, "token_failed");
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  const expSeconds = Number.parseInt(claims.exp || "0", 10);
  const emailVerified =
    claims.email_verified === true || claims.email_verified === "true";

  if (
    claims.aud !== clientId ||
    !VALID_GOOGLE_ISSUERS.has(claims.iss) ||
    !Number.isFinite(expSeconds) ||
    expSeconds <= nowSeconds ||
    !claims.sub ||
    !claims.email
  ) {
    return redirectWithError(baseUrl, "token_failed");
  }

  if (claims.nonce && !safeTimingEqual(claims.nonce, storedNonce)) {
    return redirectWithError(baseUrl, "invalid_state");
  }

  if (!emailVerified) {
    return redirectWithError(baseUrl, "unverified_email");
  }

  // Step 4: Associate verified Google identity with FastAPI database account
  const fullName =
    (typeof claims.name === "string" && claims.name.trim()) ||
    claims.email.split("@")[0];

  try {
    const backendRes = await fetch(`${getBackendUrl()}/auth/oauth/google`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Internal-Auth-Secret": authSecret,
      },
      body: JSON.stringify({
        email: claims.email,
        full_name: fullName,
        provider_account_id: String(claims.sub),
        email_verified: true,
      }),
      cache: "no-store",
    });

    const backendData = await backendRes.json().catch(() => null);

    if (!backendRes.ok) {
      if (backendRes.status === 409) {
        return redirectWithError(baseUrl, "account_exists");
      }
      if (backendRes.status === 503) {
        return redirectWithError(baseUrl, "not_configured");
      }
      return redirectWithError(baseUrl, "backend_error");
    }

    if (!backendData?.access_token) {
      return redirectWithError(baseUrl, "backend_error");
    }

    // Step 5: Store signed FastAPI JWT in the shared HttpOnly session cookie
    const successResponse = clearTempOAuthCookies(
      NextResponse.redirect(`${baseUrl}/dashboard`)
    );
    successResponse.cookies.set(
      AUTH_COOKIE_NAME,
      backendData.access_token,
      getAuthCookieOptions(true)
    );
    return successResponse;
  } catch {
    return redirectWithError(baseUrl, "backend_error");
  }
}
