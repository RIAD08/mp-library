/**
 * Structured logging with defensive redaction.
 *
 * Secrets must never reach stdout: GitHub Actions masks registered secrets but
 * values can still leak through error messages or URLs. Every logged string is
 * passed through `redact()` first.
 */

const REDACTIONS: Array<[RegExp, string]> = [
  [/postgres(?:ql)?:\/\/[^\s"'<>]+/gi, "[redacted-database-url]"],
  [/https?:\/\/[^\s"'<>]*:[^\s"'<>]*@[^\s"'<>]+/gi, "[redacted-url-with-credentials]"],
  [/\b(api[_-]?key|token|secret|password|authorization|signature|cookie|key)=([^&\s"']+)/gi, "$1=[redacted]"],
  // GitHub token formats: ghp_/gho_/ghu_/ghs_/ghr_ (PAT, OAuth, server, refresh)
  // and fine-grained github_pat_. They are not JWTs nor hex, so they need their
  // own pattern to honour the "no secret reaches stdout" contract.
  [/\b(?:gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g, "[redacted-github-token]"],
  [/\bBearer\s+[A-Za-z0-9._~+/=-]{16,}/gi, "Bearer [redacted]"],
  [/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g, "[redacted-jwt]"],
  [/\b[a-f0-9]{64}\b/gi, "[redacted-64hex]"],
  [/\b[a-f0-9]{40}\b/gi, "[redacted-40hex]"],
];

export function redact(value: unknown): string {
  const raw =
    value instanceof Error
      ? `${value.name}: ${value.message}`
      : typeof value === "string"
        ? value
        : safeStringify(value);

  let output = raw;
  for (const [pattern, replacement] of REDACTIONS) {
    output = output.replace(pattern, replacement);
  }

  // Strip control characters that could break log lines.
  output = output.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ");

  return output.length > 400 ? `${output.slice(0, 397)}...` : output;
}

function safeStringify(value: unknown): string {
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return "[unserializable]";
  }
}

function sanitize(value: unknown, depth = 0): unknown {
  if (depth > 3) return "[truncated]";
  if (value === null || typeof value === "number" || typeof value === "boolean") return value;
  if (typeof value === "string") return redact(value);
  if (Array.isArray(value)) return value.slice(0, 20).map((item) => sanitize(item, depth + 1));
  if (typeof value === "object") {
    const output: Record<string, unknown> = {};
    let index = 0;
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      if (index >= 30) break;
      output[key] = sanitize(item, depth + 1);
      index += 1;
    }
    return output;
  }
  return redact(value);
}

type Level = "info" | "warn" | "error";

function emit(level: Level, event: string, fields: Record<string, unknown>): void {
  const line = {
    ts: new Date().toISOString(),
    level,
    event,
    ...(sanitize(fields) as Record<string, unknown>),
  };
  const serialized = JSON.stringify(line);
  if (level === "error") console.error(serialized);
  else if (level === "warn") console.warn(serialized);
  else console.log(serialized);
}

export function logEvent(event: string, fields: Record<string, unknown> = {}): void {
  emit("info", event, fields);
}

export function logWarning(event: string, fields: Record<string, unknown> = {}): void {
  emit("warn", event, fields);
}

export function logError(event: string, error: unknown, fields: Record<string, unknown> = {}): void {
  emit("error", event, {
    ...fields,
    error: error instanceof Error ? `${error.name}: ${error.message}` : error,
  });
}
