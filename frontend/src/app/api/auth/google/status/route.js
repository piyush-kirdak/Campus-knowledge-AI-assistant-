import { connection } from "next/server";
import { getGoogleOAuthStatus } from "@/lib/authConfig";

/**
 * Reports honestly whether server-side Google OAuth / Auth.js credentials
 * are configured without ever exposing secret values.
 */
export async function GET() {
  // Always read live environment variables at request time
  await connection();
  const status = getGoogleOAuthStatus();
  return Response.json(status, { status: 200 });
}
