import { neon } from "@neondatabase/serverless";
import { connection, NextResponse } from "next/server";

import { evaluateDatabaseHealth } from "@/lib/health";

/**
 * Lightweight, read-only health probe.
 *
 * - `SELECT 1` only, through the application database URL.
 * - 200 when the query succeeds, 503 otherwise.
 * - Generic payload, no SQL, no driver error, no identifier.
 * - `Cache-Control: no-store` so proxies and CDNs never cache an outage.
 * - Request-time rendering via `connection()` (Cache Components enabled).
 */

const NO_STORE_HEADERS: Record<string, string> = {
  "cache-control": "no-store, max-age=0",
  "x-content-type-options": "nosniff",
};

function response(status: 200 | 503) {
  return NextResponse.json(
    { status: status === 200 ? "ok" : "unavailable" },
    { status, headers: NO_STORE_HEADERS },
  );
}

export async function GET() {
  await connection();

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    return response(503);
  }

  try {
    const sql = neon(databaseUrl);
    const evaluation = await evaluateDatabaseHealth(async () => sql.query("SELECT 1 AS ok"));
    if (evaluation.healthy) return response(200);

    // Only the reason category is logged, never the driver message.
    console.error("[health] database probe failed", evaluation.reason);
    return response(503);
  } catch {
    console.error("[health] database probe unavailable");
    return response(503);
  }
}
