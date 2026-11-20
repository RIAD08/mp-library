/**
 * Database health evaluation for `GET /api/health`.
 *
 * Kept independent from Next.js and from the Neon driver so it can be unit
 * tested with an injected probe. The response exposed by the route is
 * intentionally generic: no SQL, no error message, no identifier.
 */

export type HealthReason = "ok" | "unexpected_result" | "timeout" | "probe_error";

export type HealthEvaluation = {
  healthy: boolean;
  reason: HealthReason;
};

const DEFAULT_TIMEOUT_MS = 4_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function evaluateDatabaseHealth(
  probe: () => Promise<unknown>,
  timeoutMs: number = DEFAULT_TIMEOUT_MS,
): Promise<HealthEvaluation> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const value = await Promise.race([
      probe(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
      }),
    ]);

    if (!Array.isArray(value) || value.length === 0 || !isRecord(value[0])) {
      return { healthy: false, reason: "unexpected_result" };
    }
    return Number(value[0].ok) === 1
      ? { healthy: true, reason: "ok" }
      : { healthy: false, reason: "unexpected_result" };
  } catch (error) {
    return {
      healthy: false,
      reason: error instanceof Error && error.message === "timeout" ? "timeout" : "probe_error",
    };
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}
