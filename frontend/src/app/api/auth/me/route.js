import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  extractFastApiError,
  getBackendUrl,
  isSecureCookie,
} from "@/lib/authConfig";

/**
 * Returns the currently authenticated user by forwarding the HttpOnly JWT cookie
 * to FastAPI GET /auth/me.
 */
export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (!token) {
    return Response.json({ detail: "Not authenticated." }, { status: 401 });
  }

  try {
    const response = await fetch(`${getBackendUrl()}/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      cache: "no-store",
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const res = NextResponse.json(
        {
          detail: extractFastApiError(
            data,
            "Authentication required or session expired."
          ),
        },
        { status: response.status }
      );
      if (response.status === 401) {
        res.cookies.set(AUTH_COOKIE_NAME, "", {
          httpOnly: true,
          secure: isSecureCookie(),
          sameSite: "lax",
          path: "/",
          maxAge: 0,
        });
      }
      return res;
    }

    return Response.json({ user: data }, { status: 200 });
  } catch {
    return Response.json(
      { detail: "Unable to verify session with authentication server." },
      { status: 503 }
    );
  }
}
