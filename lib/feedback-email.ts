import { Resend } from "resend";
import {
  escapeHtml,
  feedbackTypeLabels,
  type FeedbackInput,
} from "@/lib/feedback-validation";

export type EmailConfig = {
  apiKey: string;
  to: string;
  from: string;
};

export function readEmailConfig(): EmailConfig | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.FEEDBACK_TO_EMAIL?.trim();
  const from = process.env.FEEDBACK_FROM_EMAIL?.trim();

  if (!apiKey || !to || !from) return null;
  return { apiKey, to, from };
}

function formatSubmittedAt(isoDate: string) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;

  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Africa/Casablanca",
  }).format(date);
}

export async function sendFeedbackEmail(
  input: FeedbackInput,
  createdAt: string,
  config: EmailConfig,
) {
  const resend = new Resend(config.apiKey);
  const typeLabel = feedbackTypeLabels[input.type];
  const submittedAt = formatSubmittedAt(createdAt);
  const name = input.name ?? "Non renseigné";
  const email = input.email ?? "Non renseigné";

  const text = [
    "Nouveau retour CPGE Library",
    `Type : ${typeLabel}`,
    `Nom : ${name}`,
    `Email : ${email}`,
    `Date : ${submittedAt}`,
    "",
    input.message,
  ].join("\n");

  const html = `
    <h1>Nouveau retour CPGE Library</h1>
    <p><strong>Type :</strong> ${escapeHtml(typeLabel)}</p>
    <p><strong>Nom :</strong> ${escapeHtml(name)}</p>
    <p><strong>Email :</strong> ${escapeHtml(email)}</p>
    <p><strong>Date :</strong> ${escapeHtml(submittedAt)}</p>
    <p><strong>Message :</strong></p>
    <pre style="white-space:pre-wrap;font-family:sans-serif">${escapeHtml(input.message)}</pre>
  `;

  const result = await resend.emails.send({
    from: config.from,
    to: config.to,
    replyTo: input.email ?? undefined,
    subject: `[CPGE Library] ${typeLabel}`,
    text,
    html,
  });

  if (result.error) {
    throw new Error(result.error.message || "Resend a refusé l'envoi");
  }
}
