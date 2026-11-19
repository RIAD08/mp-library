import type { Check, CollectorOutput, Metrics } from "../types.ts";
import { probeApiSafety, type WebsiteOptions } from "./website.ts";

export type FeedbackOptions = WebsiteOptions & {
  /** Aggregated, non-personal statistics produced by the Neon collector. */
  dbFacts?: Metrics;
};

function asCount(value: Metrics[string] | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : null;
}

export async function collectFeedback(options: FeedbackOptions): Promise<CollectorOutput> {
  const checks: Check[] = [...(await probeApiSafety(options.baseUrl, options))];

  checks.push({
    id: "feedback:write-tests",
    label: "Validation, rate-limit et anti-spam",
    status: "UNKNOWN",
    evidence: "unavailable",
    informational: true,
    detail:
      "Aucun POST de test n'est envoyé : vérifier la validation, le rate-limit et le honeypot exigerait d'écrire de vraies lignes. " +
      "Ces comportements restent couverts par les tests automatisés du dépôt.",
  });

  const total = asCount(options.dbFacts?.feedback_total);
  const sent = asCount(options.dbFacts?.feedback_sent);
  const failed = asCount(options.dbFacts?.feedback_failed);
  const pending = asCount(options.dbFacts?.feedback_pending);
  const stalePending = asCount(options.dbFacts?.feedback_stale_pending);

  if (total === null || sent === null || failed === null) {
    checks.push({
      id: "feedback:email-status",
      label: "Notifications email des feedbacks",
      status: "BLOCKED",
      evidence: "unavailable",
      detail:
        "Statut d'envoi des notifications non vérifiable : aucune lecture SQL en lecture seule n'a abouti (voir section Neon).",
    });
  } else {
    checks.push({
      id: "feedback:email-status",
      label: "Notifications email des feedbacks",
      status: failed > 0 || (stalePending ?? 0) > 0 ? "WARNING" : "OK",
      evidence: "verified",
      detail: `${total} feedback(s) en base : ${sent} notifié(s) par email, ${failed} échec(s), ${pending ?? 0} en attente (dont ${stalePending ?? 0} depuis plus d'une heure).`,
      metrics: { total, sent, failed, pending: pending ?? 0 },
    });
  }

  checks.push({
    id: "feedback:receiver",
    label: "Réception Google Apps Script",
    status: "UNKNOWN",
    evidence: "unavailable",
    informational: true,
    detail:
      "Apps Script n'expose pas d'état de livraison interrogeable. Les échecs d'envoi restent visibles dans les exécutions du script et dans le run GitHub Actions.",
  });

  const section = {
    id: "feedback" as const,
    title: "Feedback API",
    checks,
  };

  const apiChecks = checks.filter((check) => check.id.startsWith("api:feedback"));
  const facts: Metrics = {
    feedback_api_ok: apiChecks.length > 0 && apiChecks.every((check) => check.status === "OK"),
    feedback_check_total: total ?? -1,
  };

  return { sections: [section], facts };
}
