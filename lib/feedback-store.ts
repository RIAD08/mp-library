import { createHash } from "node:crypto";
import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import type { FeedbackInput } from "@/lib/feedback-validation";

const PER_CLIENT_LIMIT = 8;
const GLOBAL_LIMIT = 80;

export type StoredFeedback = {
  id: string;
  createdAt: string;
};

type Sql = NeonQueryFunction<false, false>;

let schemaReady: Promise<void> | null = null;

function databaseUrl() {
  const value = process.env.DATABASE_URL?.trim();
  return value ? value : null;
}

export function feedbackDatabaseConfigured() {
  return databaseUrl() !== null;
}

function sqlClient() {
  const url = databaseUrl();
  if (!url) return null;
  return neon(url);
}

async function ensureSchema(sql: Sql) {
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS feedback (
          id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
          name text,
          email text,
          type text NOT NULL,
          message text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now(),
          email_status text NOT NULL DEFAULT 'pending',
          email_error text,
          read_at timestamptz,
          CONSTRAINT feedback_email_status_check
            CHECK (email_status IN ('pending', 'sent', 'failed'))
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS feedback_created_at_idx
        ON feedback (created_at DESC)
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS feedback_email_status_idx
        ON feedback (email_status)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS feedback_attempt (
          id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
          client_hash text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS feedback_attempt_lookup_idx
        ON feedback_attempt (client_hash, created_at DESC)
      `;
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }

  await schemaReady;
}

function clientHash(ip: string) {
  return createHash("sha256")
    .update(`cpge-feedback-v1|${ip}`)
    .digest("hex");
}

export async function assertFeedbackAllowed(ip: string) {
  const sql = sqlClient();
  if (!sql) {
    throw new Error("DATABASE_URL manquant");
  }

  await ensureSchema(sql);
  const hash = clientHash(ip);

  await sql`
    DELETE FROM feedback_attempt
    WHERE created_at < now() - interval '2 hours'
  `;

  const perClient = await sql`
    SELECT count(*)::int AS count
    FROM feedback_attempt
    WHERE client_hash = ${hash}
      AND created_at > now() - interval '1 hour'
  `;
  const global = await sql`
    SELECT count(*)::int AS count
    FROM feedback_attempt
    WHERE created_at > now() - interval '1 hour'
  `;

  const clientCount = Number(perClient[0]?.count ?? 0);
  const globalCount = Number(global[0]?.count ?? 0);

  if (clientCount >= PER_CLIENT_LIMIT || globalCount >= GLOBAL_LIMIT) {
    return false;
  }

  await sql`
    INSERT INTO feedback_attempt (client_hash)
    VALUES (${hash})
  `;

  return true;
}

export async function insertFeedback(input: FeedbackInput): Promise<StoredFeedback> {
  const sql = sqlClient();
  if (!sql) {
    throw new Error("DATABASE_URL manquant");
  }

  await ensureSchema(sql);
  const rows = await sql`
    INSERT INTO feedback (name, email, type, message, email_status)
    VALUES (${input.name}, ${input.email}, ${input.type}, ${input.message}, 'pending')
    RETURNING id::text AS id, created_at
  `;

  const row = rows[0];
  if (!row?.id) {
    throw new Error("Insertion sans identifiant");
  }

  const createdAt =
    row.created_at instanceof Date
      ? row.created_at.toISOString()
      : String(row.created_at);

  return { id: String(row.id), createdAt };
}

export async function recordEmailResult(
  id: string,
  status: "sent" | "failed",
  error: string | null,
) {
  const sql = sqlClient();
  if (!sql) return;

  const safeError = error ? error.slice(0, 500) : null;
  await sql`
    UPDATE feedback
    SET email_status = ${status},
        email_error = ${safeError}
    WHERE id = ${id}::uuid
  `;
}
