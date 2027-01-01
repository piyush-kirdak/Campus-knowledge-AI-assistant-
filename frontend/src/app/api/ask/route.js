import { APP_CONFIG } from "@/lib/constants";

const BACKEND_URL = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  APP_CONFIG.apiBaseUrl
).replace(/\/$/, "");

// Generous timeout for local Ollama inference (qwen3.5:4b)
const REQUEST_TIMEOUT_MS = 120_000;

/**
 * Same-origin proxy for POST /ask on the FastAPI backend.
 * Validates input to match backend QuestionRequest (1..1000 chars)
 * and avoids browser CORS issues without modifying the Python backend.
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

  const question = typeof body?.question === "string" ? body.question.trim() : "";

  if (!question) {
    return Response.json(
      { detail: "Question cannot be empty." },
      { status: 422 }
    );
  }

  if (question.length > APP_CONFIG.maxQuestionLength) {
    return Response.json(
      {
        detail: `Question must be ${APP_CONFIG.maxQuestionLength} characters or fewer.`,
      },
      { status: 422 }
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  // Abort upstream request if the client cancels (e.g. clicks Clear / New Chat)
  const onClientAbort = () => controller.abort();
  request.signal?.addEventListener("abort", onClientAbort, { once: true });

  try {
    const response = await fetch(`${BACKEND_URL}/ask`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ question }),
      cache: "no-store",
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      return Response.json(
        {
          detail:
            data?.detail ||
            `FastAPI backend returned HTTP ${response.status}.`,
        },
        { status: response.status }
      );
    }

    if (typeof data?.answer !== "string") {
      return Response.json(
        { detail: "Unexpected response format from FastAPI backend." },
        { status: 502 }
      );
    }

    return Response.json(
      {
        question: data.question || question,
        answer: data.answer,
        sources: Array.isArray(data.sources) ? data.sources : [],
      },
      { status: 200 }
    );
  } catch (error) {
    if (request.signal?.aborted) {
      return new Response(null, { status: 499 });
    }
    if (error.name === "AbortError") {
      return Response.json(
        {
          detail:
            "The backend took too long to respond. Ensure Ollama is running and try again.",
        },
        { status: 504 }
      );
    }
    return Response.json(
      {
        detail: `Unable to reach the FastAPI backend at ${BACKEND_URL}. Make sure it is running (uvicorn backend.api.server:app --reload).`,
      },
      { status: 503 }
    );
  } finally {
    clearTimeout(timeout);
    request.signal?.removeEventListener("abort", onClientAbort);
  }
}
