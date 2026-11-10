export const FEEDBACK_TYPES = ["opinion", "suggestion", "bug", "autre"] as const;

export type FeedbackType = (typeof FEEDBACK_TYPES)[number];

export type FeedbackInput = {
  name: string | null;
  email: string | null;
  type: FeedbackType;
  message: string;
};

export type ValidationResult =
  | { ok: true; value: FeedbackInput; honeypot: boolean }
  | { ok: false; error: string; status: 400 };

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanText(value: string, max: number) {
  const withoutControls = Array.from(value)
    .filter((character) => {
      const code = character.charCodeAt(0);
      return code === 9 || code === 10 || code === 13 || code >= 32;
    })
    .join("");

  return withoutControls.trim().slice(0, max);
}

export function validateFeedbackBody(body: unknown): ValidationResult {
  if (!isRecord(body)) {
    return { ok: false, status: 400, error: "Requête invalide." };
  }

  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return {
      ok: true,
      honeypot: true,
      value: {
        name: null,
        email: null,
        type: "opinion",
        message: "ignored",
      },
    };
  }

  if (body.website !== undefined && typeof body.website !== "string") {
    return { ok: false, status: 400, error: "Requête invalide." };
  }

  if (body.name !== undefined && typeof body.name !== "string") {
    return { ok: false, status: 400, error: "Le nom est invalide." };
  }

  if (body.email !== undefined && typeof body.email !== "string") {
    return { ok: false, status: 400, error: "L'adresse email est invalide." };
  }

  if (body.type !== undefined && typeof body.type !== "string") {
    return { ok: false, status: 400, error: "Type de feedback invalide." };
  }

  if (typeof body.message !== "string") {
    return {
      ok: false,
      status: 400,
      error: "Le message doit contenir au moins 5 caractères.",
    };
  }

  const message = cleanText(body.message, 2000);
  if (message.length < 5) {
    return {
      ok: false,
      status: 400,
      error: "Le message doit contenir au moins 5 caractères.",
    };
  }

  if (cleanText(body.message, 4000).length > 2000) {
    return {
      ok: false,
      status: 400,
      error: "Le message ne doit pas dépasser 2000 caractères.",
    };
  }

  const type = body.type === undefined || body.type === "" ? "opinion" : body.type;
  if (!FEEDBACK_TYPES.includes(type as FeedbackType)) {
    return { ok: false, status: 400, error: "Type de feedback invalide." };
  }

  const email = body.email ? cleanText(body.email, 200) : "";
  if (email && !emailPattern.test(email)) {
    return { ok: false, status: 400, error: "Adresse email invalide." };
  }

  const name = body.name ? cleanText(body.name, 100) : "";

  return {
    ok: true,
    honeypot: false,
    value: {
      name: name || null,
      email: email || null,
      type: type as FeedbackType,
      message,
    },
  };
}

export function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export const feedbackTypeLabels: Record<FeedbackType, string> = {
  opinion: "Opinion",
  suggestion: "Suggestion",
  bug: "Signaler un bug",
  autre: "Autre",
};
