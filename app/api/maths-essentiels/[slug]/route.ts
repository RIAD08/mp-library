import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

import { NextResponse } from "next/server";

import { mathsEssentialsByFileName } from "@/data/maths-essentials";

/**
 * Sert en lecture seule les chapitres essentiels de Mathématiques depuis
 * `Mathematics/Cours_essentiels/` (aucune copie dans `public/`).
 * Slug = `fileName` intégré du catalogue ; tout autre slug → 404.
 * `?download=1` force le téléchargement, sinon affichage inline.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const entry = mathsEssentialsByFileName.get(decodeURIComponent(slug));
  if (!entry) {
    return NextResponse.json({ error: "Document introuvable" }, { status: 404 });
  }

  const filePath = path.join(
    process.cwd(),
    "Mathematics",
    "Cours_essentiels",
    entry.sourceFileName,
  );

  let size: number;
  try {
    size = (await stat(filePath)).size;
  } catch {
    return NextResponse.json({ error: "Document introuvable" }, { status: 404 });
  }

  const download =
    new URL(request.url).searchParams.get("download") === "1";
  const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream;

  return new NextResponse(stream, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(size),
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${entry.fileName}"`,
      "Cache-Control": "private, max-age=3600",
    },
  });
}
