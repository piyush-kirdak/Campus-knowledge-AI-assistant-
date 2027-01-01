import { APP_CONFIG } from "@/lib/constants";

const BACKEND_URL = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  APP_CONFIG.apiBaseUrl
).replace(/\/$/, "");

/**
 * Same-origin proxy for GET /health on the FastAPI backend.
 * Avoids browser CORS errors without modifying the Python backend.
 */
export async function GET() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`${BACKEND_URL}/health`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data) {
      return Response.json(
        {
          status: "offline",
          rag_initialized: false,
          detail: `Backend health check returned HTTP ${response.status}.`,
        },
        { status: 503 }
      );
    }

    return Response.json(
      {
        status: data.status || (data.rag_initialized ? "ok" : "starting"),
        rag_initialized: Boolean(data.rag_initialized),
      },
      { status: 200 }
    );
  } catch {
    return Response.json(
      {
        status: "offline",
        rag_initialized: false,
        detail: `Cannot reach FastAPI backend at ${BACKEND_URL}.`,
      },
      { status: 503 }
    );
  } finally {
    clearTimeout(timeout);
  }
}
