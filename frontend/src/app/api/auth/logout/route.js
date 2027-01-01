import { NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  getBackendUrl,
  isSecureCookie,
} from "@/lib/authConfig";

/**
 * Clears the HttpOnly auth cookie to log out the current browser session.
 * Note: Stateless JWTs cannot be server-side revoked without a denylist table.
 */
export async function POST() {
  let message =
    "Logged out of this browser session. Previously issued stateless tokens remain valid until expiration.";

  try {
    const response = await fetch(`${getBackendUrl()}/auth/logout`, {
      method: "POST",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });
    const data = await response.json().catch(() => null);
    if (typeof data?.message === "string") {
      message = data.message;
    }
  } catch {
    // Still clear the local browser cookie even if backend is temporarily unreachable
  }

  const res = NextResponse.json({ message }, { status: 200 });
  res.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isSecureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
