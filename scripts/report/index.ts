import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { assembleReport } from "./assemble.ts";
import { loadConfig, sourcePresence, type ReportConfig } from "./config.ts";
import { collectFeedback } from "./collectors/feedback.ts";
import { collectGithub } from "./collectors/github.ts";
import { collectNeon } from "./collectors/neon.ts";
import { collectUptimeRobot } from "./collectors/uptimerobot.ts";
import { collectVercel } from "./collectors/vercel.ts";
import { collectWebsite } from "./collectors/website.ts";
import { logError, logEvent } from "./log.ts";
import { renderHtml, renderMarkdown, subjectFor } from "./render.ts";
import { sendEnvelope } from "./send.ts";
import { isValidSecret, signEnvelope } from "./sign.ts";
import { isScheduledSendWindow, REPORT_LOCAL_HOUR } from "./time.ts";
import type { CollectorOutput, Metrics, Section, SectionId } from "./types.ts";

async function runCollector(
  name: SectionId,
  task: () => Promise<CollectorOutput>,
): Promise<CollectorOutput> {
  const started = Date.now();
  try {
    const output = await task();
    logEvent("collector.done", {
      collector: name,
      ms: Date.now() - started,
      sections: output.sections.length,
    });
    return output;
  } catch (error) {
    logError("collector.failed", error, { collector: name, ms: Date.now() - started });
    return { sections: [], facts: {} };
  }
}

/**
 * Cross-source inference: a production deployment older than the last commit
 * on main is not necessarily a problem, but it must be visible.
 */
function applyCrossChecks(sections: Section[], facts: Metrics): void {
  const deploymentSha = facts.vercel_deployment_sha;
  const headSha = facts.github_commit;
  if (
    typeof deploymentSha !== "string" ||
    deploymentSha.length === 0 ||
    typeof headSha !== "string" ||
    headSha.length === 0
  ) {
    return;
  }

  const section = sections.find((candidate) => candidate.id === "vercel");
  if (!section) return;

  if (deploymentSha !== headSha) {
    section.checks.push({
      id: "vc:sync",
      label: "Synchronisation avec main",
      status: "WARNING",
      evidence: "inference",
      detail: `Le déploiement de production ${deploymentSha.slice(0, 7)} ne correspond pas au dernier commit de main ${headSha.slice(0, 7)}.`,
    });
    facts.vercel_deployment_synced = false;
  } else {
    facts.vercel_deployment_synced = true;
  }
}

function artifactBase(config: ReportConfig, localDate: string, localTime: string): string {
  const directory = join(process.cwd(), config.artifactDir);
  mkdirSync(directory, { recursive: true });
  return join(directory, `${localDate}-${localTime.replace(":", "")}`);
}

async function main(): Promise<number> {
  const config = loadConfig();
  const startedAt = new Date();
  const startedMs = Date.now();

  logEvent("report.start", {
    mode: config.mode,
    dry_run: config.dryRun,
    target: config.targetUrl,
    local_date: config.local.date,
    local_hour: config.local.hour,
    event: config.eventName,
    sources: sourcePresence(config),
  });

  if (
    !config.dryRun &&
    config.eventName === "schedule" &&
    !isScheduledSendWindow(config.local.hour)
  ) {
    logEvent("report.skip", {
      reason: "before_local_hour",
      local_hour: config.local.hour,
      earliest_hour: REPORT_LOCAL_HOUR,
      local_date: config.local.date,
    });
    return 0;
  }

  const website = await runCollector("site", () =>
    collectWebsite({ baseUrl: config.targetUrl }),
  );

  const [github, vercel, uptimerobot, neon] = await Promise.all([
    runCollector("github", () =>
      collectGithub({
        repo: config.githubRepo,
        token: config.githubToken,
        adminToken: config.githubAdminToken,
      }),
    ),
    runCollector("vercel", () =>
      collectVercel({
        token: config.vercelToken,
        projectId: config.vercelProjectId,
        teamSlug: config.vercelTeamSlug,
        teamId: config.vercelTeamId,
        targetUrl: config.targetUrl,
      }),
    ),
    runCollector("uptimerobot", () =>
      collectUptimeRobot({
        apiKey: config.uptimeRobotKey,
        siteChallenged: website.facts.site_challenged === true,
        targetUrl: config.targetUrl,
      }),
    ),
    runCollector("neon", () =>
      collectNeon({
        readonlyUrl: config.neonReadonlyUrl,
        apiKey: config.neonApiKey,
        projectId: config.neonProjectId,
      }),
    ),
  ]);

  const feedback = await runCollector("feedback", () =>
    collectFeedback({ baseUrl: config.targetUrl, dbFacts: neon.facts }),
  );

  const sections: Section[] = [
    ...website.sections,
    ...github.sections,
    ...vercel.sections,
    ...uptimerobot.sections,
    ...neon.sections,
    ...feedback.sections,
  ];

  const facts: Metrics = {
    ...website.facts,
    ...github.facts,
    ...vercel.facts,
    ...uptimerobot.facts,
    ...neon.facts,
    ...feedback.facts,
  };

  applyCrossChecks(sections, facts);

  const durationMs = Date.now() - startedMs;
  const report = assembleReport({
    startedAt,
    mode: config.mode,
    target: config.targetUrl,
    sections,
    facts,
    durationMs,
  });

  const subject = subjectFor(report);
  const markdown = renderMarkdown(report);
  const html = renderHtml(report);
  const base = artifactBase(config, report.localDate, report.localTime);
  writeFileSync(`${base}.md`, markdown, "utf8");
  writeFileSync(`${base}.html`, html, "utf8");
  writeFileSync(`${base}.json`, `${JSON.stringify(report, null, 2)}\n`, "utf8");

  const totalChecks = report.sections.reduce((sum, section) => sum + section.checks.length, 0);
  logEvent("report.ready", {
    status: report.status,
    sections: report.sections.length,
    checks: totalChecks,
    subject,
    artifact: `${base}.md`,
    duration_ms: durationMs,
    html_bytes: Buffer.byteLength(html, "utf8"),
  });

  if (config.dryRun) {
    process.stdout.write(`\n${markdown}\n`);
    logEvent("report.dry_run", { status: report.status, subject });
    return 0;
  }

  if (!config.webhookUrl || !isValidSecret(config.hmacSecret)) {
    writeFileSync(
      join(process.cwd(), config.artifactDir, "last-error.txt"),
      "Livraison non configurée : REPORT_WEBHOOK_URL ou REPORT_HMAC_SECRET absent ou trop court.\n",
      "utf8",
    );
    logError(
      "report.delivery_not_configured",
      new Error("REPORT_WEBHOOK_URL ou REPORT_HMAC_SECRET absent ou trop court"),
      { artifact: `${base}.md`, subject },
    );
    return 2;
  }

  const envelope = signEnvelope(config.hmacSecret, {
    mode: report.mode,
    dedupeKey: config.dedupeKey,
    subject,
    text: markdown,
    html,
  });

  const outcome = await sendEnvelope({ webhookUrl: config.webhookUrl, envelope });
  if (outcome.error) {
    writeFileSync(
      `${base}-send-error.json`,
      `${JSON.stringify({ at: new Date().toISOString(), dedupeKey: config.dedupeKey, ...outcome }, null, 2)}\n`,
      "utf8",
    );
    writeFileSync(
      join(process.cwd(), config.artifactDir, "last-error.txt"),
      `Échec d'envoi (${outcome.error}) après ${outcome.attempts} tentative(s), code HTTP ${outcome.status}.\n`,
      "utf8",
    );
    logError("report.send_failed", new Error(outcome.error), {
      status_code: outcome.status,
      attempts: outcome.attempts,
      dedupe_key: config.dedupeKey,
    });
    return 1;
  }

  writeFileSync(
    `${base}-sent.json`,
    `${JSON.stringify(
      {
        at: new Date().toISOString(),
        dedupeKey: config.dedupeKey,
        duplicate: outcome.duplicate,
        delivered: outcome.delivered,
        statusCode: outcome.status,
        attempts: outcome.attempts,
        latencyMs: outcome.ms,
      },
      null,
      2,
    )}\n`,
    "utf8",
  );

  logEvent(outcome.duplicate ? "report.duplicate" : "report.sent", {
    dedupe_key: config.dedupeKey,
    duplicate: outcome.duplicate,
    attempts: outcome.attempts,
    latency_ms: outcome.ms,
  });

  return 0;
}

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((error: unknown) => {
    logError("report.fatal", error);
    process.exitCode = 1;
  });
