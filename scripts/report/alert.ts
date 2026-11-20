/**
 * Failure alert channel.
 *
 * The workflow runs this file only when the report job fails. It sends a short
 * signed email through the same Apps Script receiver, with a unique dedupe key
 * so it never consumes the daily report slot. Missing configuration is logged
 * but does not fail the job a second time.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { loadConfig } from "./config.ts";
import { escapeHtml } from "./render.ts";
import { sendEnvelope } from "./send.ts";
import { isValidSecret, signEnvelope } from "./sign.ts";
import { alertDedupeKey, localParts, REPORT_TIMEZONE } from "./time.ts";

async function main(): Promise<void> {
  const config = loadConfig();
  const now = new Date();
  const local = localParts(now);
  const subject = `[MP LIBRARY] Alerte monitoring — ${local.date} — CRITICAL`;

  if (!config.webhookUrl || !isValidSecret(config.hmacSecret)) {
    process.stderr.write(
      `${JSON.stringify({
        event: "alert.skipped",
        reason: "delivery_not_configured",
        ts: now.toISOString(),
      })}\n`,
    );
    return;
  }

  const runUrl =
    process.env.GITHUB_SERVER_URL && process.env.GITHUB_REPOSITORY && process.env.GITHUB_RUN_ID
      ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}`
      : null;

  let lastError = "";
  try {
    lastError = readFileSync(join(process.cwd(), config.artifactDir, "last-error.txt"), "utf8").slice(0, 2000);
  } catch {
    lastError = "";
  }

  const text = [
    "MP Library — alerte de surveillance",
    "",
    `Date : ${local.date} ${local.time} (${REPORT_TIMEZONE})`,
    "Le rapport quotidien n'a pas pu être produit ou envoyé.",
    runUrl ? `Run GitHub Actions : ${runUrl}` : "Run GitHub Actions : URL indisponible.",
    lastError ? `Dernière erreur connue : ${lastError}` : "",
    "",
    "Consulter les journaux du workflow et docs/monitoring/SETUP_AND_RECOVERY.md.",
  ]
    .filter(Boolean)
    .join("\n");

  const html = [
    `<!doctype html><html lang="fr"><body style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;background:#f6f8fa;padding:24px;color:#1f2328;">`,
    `<div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #d0d7de;border-radius:8px;padding:22px;">`,
    `<div style="display:inline-block;padding:4px 10px;border-radius:999px;background:#ffebe9;color:#a40e26;border:1px solid #cf222e;font-size:12px;font-weight:700;">CRITICAL</div>`,
    `<h1 style="font-size:20px;margin:12px 0 8px 0;">Le rapport quotidien MP Library a échoué</h1>`,
    `<p style="font-size:14px;line-height:1.5;">Date : ${escapeHtml(local.date)} ${escapeHtml(local.time)} (${escapeHtml(REPORT_TIMEZONE)}).</p>`,
    runUrl
      ? `<p style="font-size:14px;line-height:1.5;">Run GitHub Actions : <a href="${escapeHtml(runUrl)}">${escapeHtml(runUrl)}</a></p>`
      : `<p style="font-size:14px;line-height:1.5;">URL du run indisponible.</p>`,
    lastError
      ? `<pre style="white-space:pre-wrap;background:#f6f8fa;border:1px solid #d0d7de;border-radius:6px;padding:10px;font-size:12px;">${escapeHtml(lastError)}</pre>`
      : "",
    `<p style="font-size:13px;color:#57606a;">Procédure de reprise : docs/monitoring/SETUP_AND_RECOVERY.md</p>`,
    `</div></body></html>`,
  ].join("");

  const envelope = signEnvelope(
    config.hmacSecret,
    {
      mode: "test",
      dedupeKey: alertDedupeKey(local.date, config.runId),
      subject,
      text,
      html,
    },
    Date.now(),
  );

  const outcome = await sendEnvelope({
    webhookUrl: config.webhookUrl,
    envelope,
    retries: 1,
    timeoutMs: 15_000,
  });

  process.stdout.write(
    `${JSON.stringify({
      event: outcome.error ? "alert.send_failed" : "alert.sent",
      ts: now.toISOString(),
      error: outcome.error,
      attempts: outcome.attempts,
    })}\n`,
  );
}

main().catch((error: unknown) => {
  process.stderr.write(
    `${JSON.stringify({
      event: "alert.fatal",
      ts: new Date().toISOString(),
      error: error instanceof Error ? error.name : "unknown",
    })}\n`,
  );
});
