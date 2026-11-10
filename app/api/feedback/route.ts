import { NextRequest, NextResponse } from "next/server";
import { sendFeedbackEmail, readEmailConfig } from "@/lib/feedback-email";
import {
  assertFeedbackAllowed,
  feedbackDatabaseConfigured,
  insertFeedback,
  recordEmailResult,
} from "@/lib/feedback-store";
import { validateFeedbackBody } from "@/lib/feedback-validation";

const memoryWindowMs = 60 * 60 * 1000;
const memoryMax = 8;
const memoryHits = new Map<string, { count: number; resetAt: number }>();

function clientAddress(request: NextRequest) {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

function memoryLimited(ip: string) {
  const now = Date.now();
  const entry = memoryHits.get(ip);

  if (!entry || now > entry.resetAt) {
    memoryHits.set(ip, { count: 1, resetAt: now + memoryWindowMs });
    return false;
  }

  if (entry.count >= memoryMax) return true;
  entry.count += 1;
  return false;
}

function unavailable() {
  return NextResponse.json(
    {
      success: false,
      saved: false,
      error:
        "L'enregistrement n'est pas disponible pour le moment. Réessayez plus tard.",
    },
    { status: 503 },
  );
}

export async function POST(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return NextResponse.json(
      { success: false, saved: false, error: "Le contenu doit être du JSON." },
      { status: 415 },
    );
  }

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > 16_000) {
    return NextResponse.json(
      { success: false, saved: false, error: "La requête est trop volumineuse." },
      { status: 413 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, saved: false, error: "Requête JSON invalide." },
      { status: 400 },
    );
  }

  const validation = validateFeedbackBody(body);
  if (!validation.ok) {
    return NextResponse.json(
      { success: false, saved: false, error: validation.error },
      { status: validation.status },
    );
  }

  if (validation.honeypot) {
    return NextResponse.json({ success: true, saved: false });
  }

  if (!feedbackDatabaseConfigured()) {
    return unavailable();
  }

  const ip = clientAddress(request);
  if (memoryLimited(ip)) {
    return NextResponse.json(
      {
        success: false,
        saved: false,
        error: "Trop de soumissions récentes. Veuillez réessayer dans une heure.",
      },
      { status: 429 },
    );
  }

  try {
    const allowed = await assertFeedbackAllowed(ip);
    if (!allowed) {
      return NextResponse.json(
        {
          success: false,
          saved: false,
          error: "Trop de soumissions récentes. Veuillez réessayer dans une heure.",
        },
        { status: 429 },
      );
    }
  } catch (error) {
    console.error("[feedback] rate-limit check failed", error instanceof Error ? error.name : "error");
    return unavailable();
  }

  let stored: { id: string; createdAt: string };
  try {
    stored = await insertFeedback(validation.value);
  } catch (error) {
    console.error("[feedback] insert failed", error instanceof Error ? error.name : "error");
    return unavailable();
  }

  const emailConfig = readEmailConfig();
  if (!emailConfig) {
    try {
      await recordEmailResult(stored.id, "failed", "Configuration email incomplète");
    } catch (error) {
      console.error("[feedback] status update failed", error instanceof Error ? error.name : "error");
    }

    return NextResponse.json({
      success: true,
      saved: true,
      emailSent: false,
      message:
        "Votre message a été enregistré. La notification par email n'a pas pu être envoyée.",
    });
  }

  try {
    await sendFeedbackEmail(validation.value, stored.createdAt, emailConfig);
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Échec d'envoi";
    try {
      await recordEmailResult(stored.id, "failed", reason);
    } catch (updateError) {
      console.error(
        "[feedback] status update failed",
        updateError instanceof Error ? updateError.name : "error",
      );
    }

    return NextResponse.json({
      success: true,
      saved: true,
      emailSent: false,
      message:
        "Votre message a été enregistré. La notification par email n'a pas pu être envoyée.",
    });
  }

  try {
    await recordEmailResult(stored.id, "sent", null);
  } catch (error) {
    console.error("[feedback] status update failed", error instanceof Error ? error.name : "error");
  }

  return NextResponse.json({
    success: true,
    saved: true,
    emailSent: true,
    message: "Votre message a été enregistré. Merci pour votre retour.",
  });
}
