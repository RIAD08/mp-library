import type { Check, CheckStatus, Metrics, Report, Section } from "./types.ts";
import { evidenceLabel, statusLabel } from "./status.ts";
import { formatDuration } from "./time.ts";

const EVIDENCE_FR: Record<Check["evidence"], string> = {
  verified: "vérifié",
  inference: "inférence",
  unavailable: "indisponible",
};

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function clean(value: string, max = 600): string {
  const singleLine = value.replace(/\s+/g, " ").trim();
  return singleLine.length > max ? `${singleLine.slice(0, max - 1)}…` : singleLine;
}

function metricsLabel(metrics: Metrics | undefined): string {
  if (!metrics) return "";
  const parts = Object.entries(metrics)
    .filter(([, value]) => value !== null && value !== "")
    .slice(0, 6)
    .map(([key, value]) => `${key}=${String(value)}`);
  return parts.length > 0 ? ` (${parts.join(", ")})` : "";
}

export function subjectFor(report: Report): string {
  return `[MP LIBRARY] Rapport quotidien — ${report.localDate} — ${report.status}`;
}

function renderCheckLine(check: Check): string {
  const evidence = EVIDENCE_FR[check.evidence] ?? evidenceLabel(check.evidence);
  return `- **[${check.status}]** ${clean(check.label, 120)} — ${clean(check.detail)}${metricsLabel(check.metrics)} _(${evidence})_`;
}

export function renderMarkdown(report: Report): string {
  const lines: string[] = [
    `# MP Library — Rapport quotidien — ${report.localDate}`,
    "",
    `**Statut global : ${report.status}**`,
    "",
    `- Date locale : ${report.localDate} ${report.localTime} (${report.timezone})`,
    `- Généré le : ${report.generatedAt}`,
    `- Durée de la collecte : ${formatDuration(report.durationMs)}`,
    `- Cible : ${report.target}`,
    `- Mode : ${report.mode === "test" ? "test manuel" : "quotidien"}`,
    "",
  ];

  if (report.mode === "test") {
    lines.push("> Mode test : ce rapport ne consomme pas l'emplacement du rapport quotidien.", "");
  }

  lines.push("## 1. Résumé exécutif", "");
  for (const item of report.summary) lines.push(`- ${clean(item)}`);
  lines.push("", `Statut global : **${report.status}** (${statusLabel(report.status)}).`, "");

  lines.push("## 2. Disponibilité du site", "");
  lines.push(...renderSectionBody(report, "site"));

  lines.push("## 3. Pages et fichiers PDF", "");
  lines.push(...renderSectionBody(report, "pdf"));

  lines.push("## 4. Vercel / Firewall / Bot Protection", "");
  lines.push(...renderSectionBody(report, "vercel"));

  lines.push("## 5. GitHub / Dependabot / CI", "");
  lines.push(...renderSectionBody(report, "github"));

  lines.push("## 6. UptimeRobot", "");
  lines.push(...renderSectionBody(report, "uptimerobot"));

  lines.push("## 7. Neon Database", "");
  lines.push(...renderSectionBody(report, "neon"));

  lines.push("## 8. Feedback API", "");
  lines.push(...renderSectionBody(report, "feedback"));

  lines.push("## 9. Performance et SEO", "");
  lines.push(...renderSectionBody(report, "perf"));

  lines.push("## 10. Incidents détectés", "");
  if (report.incidents.length === 0) lines.push("- Aucun incident détecté.");
  else for (const incident of report.incidents) lines.push(`- ${clean(incident)}`);
  lines.push("");

  lines.push("## 11. Actions effectuées automatiquement", "");
  for (const action of report.automaticActions) lines.push(`- ${clean(action)}`);
  lines.push("");

  lines.push("## 12. Actions nécessitant une intervention humaine", "");
  if (report.humanActions.length === 0) lines.push("- Aucune action requise.");
  else for (const action of report.humanActions) lines.push(`- ${clean(action)}`);
  lines.push("");

  lines.push("## 13. Trois prochaines priorités", "");
  report.priorities.forEach((priority, index) => lines.push(`${index + 1}. ${clean(priority)}`));
  lines.push("");

  lines.push("### Limites et sources indisponibles", "");
  for (const limitation of report.limitations) lines.push(`- ${clean(limitation)}`);
  lines.push("");

  lines.push("---", "");
  lines.push(
    `_Rapport généré automatiquement le ${report.generatedAt} (${report.localTime} ${report.timezone}), durée ${formatDuration(report.durationMs)}. Aucune donnée personnelle n'est incluse._`,
  );
  lines.push("");

  return lines.join("\n");
}

function renderSectionBody(report: Report, id: Section["id"]): string[] {
  const section = report.sections.find((candidate) => candidate.id === id);
  if (!section) return ["- **[BLOCKED]** Section indisponible.", ""];
  return section.checks.map(renderCheckLine).concat("");
}

function statusPalette(status: CheckStatus): { text: string; background: string; border: string } {
  switch (status) {
    case "OK":
      return { text: "#116329", background: "#dafbe1", border: "#2da44e" };
    case "WARNING":
      return { text: "#7d4e00", background: "#fff8c5", border: "#bf8700" };
    case "CRITICAL":
      return { text: "#a40e26", background: "#ffebe9", border: "#cf222e" };
    case "UNKNOWN":
      return { text: "#4b5563", background: "#f6f8fa", border: "#8c959f" };
    case "BLOCKED":
      return { text: "#5e3db3", background: "#fbefff", border: "#8250df" };
  }
}

function badge(status: CheckStatus): string {
  const palette = statusPalette(status);
  return `<span style="display:inline-block;padding:3px 9px;border-radius:999px;background:${palette.background};color:${palette.text};border:1px solid ${palette.border};font-size:12px;font-weight:700;letter-spacing:0.02em;">${escapeHtml(status)}</span>`;
}

function checkHtml(check: Check): string {
  const palette = statusPalette(check.status);
  const metrics = metricsLabel(check.metrics);
  return [
    `<div style="border-left:3px solid ${palette.border};background:#ffffff;padding:10px 12px;margin:0 0 8px 0;border-radius:4px;">`,
    `<div style="font-size:13px;color:#57606a;margin-bottom:2px;">${badge(check.status)} <strong style="color:#1f2328;">${escapeHtml(clean(check.label, 140))}</strong></div>`,
    `<div style="font-size:14px;line-height:1.45;color:#1f2328;">${escapeHtml(clean(check.detail))}${metrics ? `<span style="color:#57606a;font-size:12px;">${escapeHtml(metrics)}</span>` : ""}</div>`,
    `<div style="font-size:11px;color:#6e7781;margin-top:4px;">Source : ${escapeHtml(EVIDENCE_FR[check.evidence] ?? evidenceLabel(check.evidence))}${check.informational ? " · information non bloquante" : ""}</div>`,
    `</div>`,
  ].join("");
}

function sectionHtml(report: Report, id: Section["id"], title: string, number: number): string {
  const section = report.sections.find((candidate) => candidate.id === id);
  const checks = section?.checks ?? [];
  return [
    `<h2 style="font-size:16px;margin:26px 0 10px 0;padding-bottom:6px;border-bottom:1px solid #d0d7de;color:#1f2328;">${number}. ${escapeHtml(title)}</h2>`,
    ...checks.map(checkHtml),
  ].join("");
}

export function renderHtml(report: Report): string {
  const globalPalette = statusPalette(report.status);

  const counts = report.sections
    .flatMap((section) => section.checks)
    .reduce<Record<CheckStatus, number>>(
      (accumulator, check) => {
        accumulator[check.status] += 1;
        return accumulator;
      },
      { OK: 0, WARNING: 0, CRITICAL: 0, UNKNOWN: 0, BLOCKED: 0 },
    );

  const summaryItems = report.summary
    .map(
      (item) =>
        `<li style="margin:0 0 6px 0;font-size:14px;line-height:1.5;color:#1f2328;">${escapeHtml(clean(item))}</li>`,
    )
    .join("");

  const incidentItems =
    report.incidents.length === 0
      ? `<li style="color:#116329;">Aucun incident détecté.</li>`
      : report.incidents
          .map(
            (incident) =>
              `<li style="margin:0 0 6px 0;font-size:14px;line-height:1.5;color:#1f2328;">${escapeHtml(clean(incident))}</li>`,
          )
          .join("");

  const automaticItems = report.automaticActions
    .map(
      (action) =>
        `<li style="margin:0 0 5px 0;font-size:14px;line-height:1.5;color:#1f2328;">${escapeHtml(clean(action))}</li>`,
    )
    .join("");

  const humanItems =
    report.humanActions.length === 0
      ? `<li style="color:#116329;">Aucune action requise.</li>`
      : report.humanActions
          .map(
            (action) =>
              `<li style="margin:0 0 5px 0;font-size:14px;line-height:1.5;color:#1f2328;">${escapeHtml(clean(action))}</li>`,
          )
          .join("");

  const priorityItems = report.priorities
    .map(
      (priority) =>
        `<li style="margin:0 0 5px 0;font-size:14px;line-height:1.5;color:#1f2328;">${escapeHtml(clean(priority))}</li>`,
    )
    .join("");

  const limitationItems = report.limitations
    .map(
      (limitation) =>
        `<li style="margin:0 0 5px 0;font-size:13px;line-height:1.45;color:#57606a;">${escapeHtml(clean(limitation))}</li>`,
    )
    .join("");

  const chips = (Object.keys(counts) as CheckStatus[])
    .filter((status) => counts[status] > 0)
    .map((status) => {
      const palette = statusPalette(status);
      return `<span style="display:inline-block;margin:0 6px 6px 0;padding:3px 8px;border-radius:4px;background:${palette.background};color:${palette.text};border:1px solid ${palette.border};font-size:12px;font-weight:600;">${status} : ${counts[status]}</span>`;
    })
    .join("");

  return [
    `<!doctype html>`,
    `<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(subjectFor(report))}</title></head>`,
    `<body style="margin:0;padding:0;background:#f6f8fa;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f2328;">`,
    `<div style="display:none;max-height:0;overflow:hidden;">${escapeHtml(report.summary[0] ?? subjectFor(report))}</div>`,
    `<div style="max-width:760px;margin:0 auto;padding:22px 16px 32px 16px;">`,

    `<div style="background:#0d1117;border-radius:8px;padding:22px 22px 18px 22px;color:#ffffff;">`,
    `<div style="font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#8b949e;">MP Library — surveillance</div>`,
    `<h1 style="margin:6px 0 8px 0;font-size:22px;line-height:1.25;color:#ffffff;">Rapport quotidien — ${escapeHtml(report.localDate)}</h1>`,
    `<div style="font-size:14px;color:#c9d1d9;">${escapeHtml(report.localTime)} ${escapeHtml(report.timezone)} · durée ${escapeHtml(formatDuration(report.durationMs))} · cible ${escapeHtml(report.target)}</div>`,
    `<div style="margin-top:14px;"><span style="display:inline-block;padding:6px 14px;border-radius:6px;background:${globalPalette.background};color:${globalPalette.text};border:1px solid ${globalPalette.border};font-size:15px;font-weight:800;">${escapeHtml(report.status)} — ${escapeHtml(statusLabel(report.status))}</span></div>`,
    `</div>`,

    report.mode === "test"
      ? `<div style="margin-top:14px;padding:12px 14px;border-radius:6px;background:#fff8c5;border:1px solid #bf8700;color:#7d4e00;font-size:13px;"><strong>Mode test manuel.</strong> Ce rapport ne consomme pas l'emplacement du rapport quotidien.</div>`
      : "",

    `<h2 style="font-size:16px;margin:24px 0 10px 0;padding-bottom:6px;border-bottom:1px solid #d0d7de;">1. Résumé exécutif</h2>`,
    `<div style="background:#ffffff;border:1px solid #d0d7de;border-radius:6px;padding:14px 16px;">`,
    `<div style="margin-bottom:10px;">${chips}</div>`,
    `<ul style="margin:0;padding-left:20px;">${summaryItems}</ul>`,
    `</div>`,

    sectionHtml(report, "site", "Disponibilité du site", 2),
    sectionHtml(report, "pdf", "Pages et fichiers PDF", 3),
    sectionHtml(report, "vercel", "Vercel / Firewall / Bot Protection", 4),
    sectionHtml(report, "github", "GitHub / Dependabot / CI", 5),
    sectionHtml(report, "uptimerobot", "UptimeRobot", 6),
    sectionHtml(report, "neon", "Neon Database", 7),
    sectionHtml(report, "feedback", "Feedback API", 8),
    sectionHtml(report, "perf", "Performance et SEO", 9),

    `<h2 style="font-size:16px;margin:26px 0 10px 0;padding-bottom:6px;border-bottom:1px solid #d0d7de;">10. Incidents détectés</h2>`,
    `<div style="background:#ffffff;border:1px solid #d0d7de;border-radius:6px;padding:12px 16px;"><ul style="margin:0;padding-left:20px;">${incidentItems}</ul></div>`,

    `<h2 style="font-size:16px;margin:26px 0 10px 0;padding-bottom:6px;border-bottom:1px solid #d0d7de;">11. Actions effectuées automatiquement</h2>`,
    `<div style="background:#ffffff;border:1px solid #d0d7de;border-radius:6px;padding:12px 16px;"><ul style="margin:0;padding-left:20px;">${automaticItems}</ul></div>`,

    `<h2 style="font-size:16px;margin:26px 0 10px 0;padding-bottom:6px;border-bottom:1px solid #d0d7de;">12. Actions nécessitant une intervention humaine</h2>`,
    `<div style="background:#ffffff;border:1px solid #d0d7de;border-radius:6px;padding:12px 16px;"><ul style="margin:0;padding-left:20px;">${humanItems}</ul></div>`,

    `<h2 style="font-size:16px;margin:26px 0 10px 0;padding-bottom:6px;border-bottom:1px solid #d0d7de;">13. Trois prochaines priorités</h2>`,
    `<div style="background:#ffffff;border:1px solid #d0d7de;border-radius:6px;padding:12px 16px;"><ol style="margin:0;padding-left:22px;">${priorityItems}</ol></div>`,

    `<h3 style="font-size:14px;margin:22px 0 8px 0;color:#57606a;">Limites et sources indisponibles</h3>`,
    `<div style="background:#ffffff;border:1px solid #d0d7de;border-radius:6px;padding:12px 16px;"><ul style="margin:0;padding-left:20px;">${limitationItems}</ul></div>`,

    `<div style="margin-top:20px;font-size:12px;line-height:1.5;color:#6e7781;text-align:center;">`,
    `Rapport généré automatiquement le ${escapeHtml(report.generatedAt)} (${escapeHtml(report.localTime)} ${escapeHtml(report.timezone)}).<br>`,
    `Aucune donnée personnelle n'est incluse. Aucune écriture en base, aucun déploiement.`,
    `</div>`,
    `</div></body></html>`,
  ].join("\n");
}
