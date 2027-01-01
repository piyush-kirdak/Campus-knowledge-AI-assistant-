import { APP_CONFIG } from "@/lib/constants";

/**
 * API service layer for the Campus Knowledge AI frontend.
 *
 * Requests go through same-origin Next.js API Route Handlers (/api/health, /api/ask),
 * which proxy server-side to the FastAPI backend (default: http://localhost:8000).
 * This avoids browser CORS issues without modifying the Python backend.
 */

/**
 * Checks FastAPI backend status via GET /api/health.
 * Possible statuses: "ok" (RAG ready), "starting" (initializing), or "offline".
 */
export async function checkBackendHealth() {
  try {
    const response = await fetch("/api/health", {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data) {
      return {
        ok: false,
        status: data?.status || "offline",
        ragInitialized: false,
        error:
          data?.detail ||
          `Cannot reach backend at ${APP_CONFIG.apiBaseUrl}.`,
      };
    }

    const ragInitialized = Boolean(data.rag_initialized);
    const status = data.status || (ragInitialized ? "ok" : "starting");

    return {
      ok: status === "ok" && ragInitialized,
      status,
      ragInitialized,
      error: null,
    };
  } catch {
    return {
      ok: false,
      status: "offline",
      ragInitialized: false,
      error: `Cannot reach backend at ${APP_CONFIG.apiBaseUrl}.`,
    };
  }
}

/**
 * Sends a student question to POST /api/ask -> FastAPI POST /ask.
 * Expected response shape:
 * {
 *   question: string,
 *   answer: string,
 *   sources: Array<{ document: string, page: number | string }>
 * }
 */
export async function askQuestion(question, { signal } = {}) {
  const trimmedQuestion = question.trim();

  if (!trimmedQuestion) {
    throw new Error("Please enter a question before sending.");
  }

  if (trimmedQuestion.length > APP_CONFIG.maxQuestionLength) {
    throw new Error(
      `Questions must be ${APP_CONFIG.maxQuestionLength} characters or fewer.`
    );
  }

  let response;
  try {
    response = await fetch("/api/ask", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ question: trimmedQuestion }),
      signal,
    });
  } catch (error) {
    if (error.name === "AbortError") {
      throw error;
    }
    throw new Error(
      "Network error while contacting the assistant service. Please try again."
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.detail || `Backend returned an error (HTTP ${response.status}).`
    );
  }

  if (typeof data?.answer !== "string") {
    throw new Error(
      "Unexpected response format from backend: missing answer field."
    );
  }

  return {
    question: data.question || trimmedQuestion,
    answer: data.answer,
    sources: Array.isArray(data.sources) ? data.sources : [],
  };
}
