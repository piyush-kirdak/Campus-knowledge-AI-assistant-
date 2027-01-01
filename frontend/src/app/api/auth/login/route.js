import { NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  extractFastApiError,
  getAuthCookieOptions,
  getBackendUrl,
} from "@/lib/authConfig";

/**
 * Same-origin proxy for FastAPI POST /auth/login.
 * Stores the signed JWT inside an HttpOnly cookie so browser JavaScript
 * never accesses or persists raw authentication tokens.
 */
export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      { detail: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(`${getBackendUrl()}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        email: body.email,
        password: body.password,
      }),
      cache: "no-store",
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return Response.json(
        {
          detail: extractFastApiError(data, "Invalid email or password."),
        },
        { status: response.status }
      );
    }

    if (!data?.access_token || !data?.user) {
      return Response.json(
        { detail: "Unexpected authentication response from server." },
        { status: 502 }
      );
    }

    // Return only the safe user object to the browser; keep token strictly HttpOnly
    const res = NextResponse.json({ user: data.user }, { status: 200 });
    res.cookies.set(
      AUTH_COOKIE_NAME,
      data.access_token,
      getAuthCookieOptions(Boolean(body.rememberMe))
    );
    return res;
  } catch {
    return Response.json(
      {
        detail:
          "Unable to reach the authentication server. Make sure FastAPI is running on http://localhost:8000.",
      },
      { status: 503 }
    );
  }
}
