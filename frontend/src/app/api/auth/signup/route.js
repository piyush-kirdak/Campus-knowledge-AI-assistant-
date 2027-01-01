import { extractFastApiError, getBackendUrl } from "@/lib/authConfig";

/**
 * Same-origin proxy for FastAPI POST /auth/signup.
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
    const response = await fetch(`${getBackendUrl()}/auth/signup`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        full_name: body.full_name,
        email: body.email,
        password: body.password,
        confirm_password: body.confirm_password,
      }),
      cache: "no-store",
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return Response.json(
        {
          detail: extractFastApiError(data, "Unable to create account."),
          errors: Array.isArray(data?.detail) ? data.detail : undefined,
        },
        { status: response.status }
      );
    }

    return Response.json({ user: data }, { status: 201 });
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
