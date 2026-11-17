/**
 * Validation des PDF d'exercices.
 *
 * Ce module est pur : le système de fichiers est injecté via `DocumentProbe`,
 * ce qui permet de tester tous les cas (fichier absent, corrigé absent, fichier
 * non-PDF, chemin externe) sans toucher au disque ni au réseau.
 */

export type ExerciseDocumentKind = "statement" | "correction";

export type ExercisePdfLike = {
  href: string;
  fileName: string;
};

export type ExerciseDocumentSource = {
  id: string;
  statement: ExercisePdfLike;
  correction?: ExercisePdfLike;
};

export type DocumentProbe = {
  isFile(path: string): boolean;
  /** Renvoie les `length` premiers octets du fichier, ou `null` si illisible. */
  readHead(path: string, length: number): string | null;
};

export type ExerciseDocumentIssue = {
  exerciseId: string;
  kind: ExerciseDocumentKind;
  href: string;
  path: string;
  message: string;
};

export const PDF_SIGNATURE = "%PDF-";

/** Un PDF d'exercice doit être un chemin local, relatif à `/documents/`. */
export function isLocalPdfHref(href: string): boolean {
  return (
    /^\/documents\/[^\s]+\.pdf$/i.test(href) &&
    !href.includes("..") &&
    !href.includes("\\") &&
    !href.includes("://")
  );
}

export function documentKindLabel(kind: ExerciseDocumentKind): string {
  return kind === "statement" ? "énoncé" : "corrigé";
}

/** Où se trouve réellement le corrigé d'un document. */
export type CorrectionLocation = "included" | "separate" | "none";

export function correctionLocation(document: {
  statement: ExercisePdfLike;
  correction?: ExercisePdfLike;
}): CorrectionLocation {
  if (!document.correction) return "none";
  return document.correction.href === document.statement.href
    ? "included"
    : "separate";
}

export function correctionLocationLabel(location: CorrectionLocation): string {
  switch (location) {
    case "included":
      return "Corrigé inclus dans le PDF";
    case "separate":
      return "Corrigé dans un PDF séparé";
    default:
      return "Corrigé non disponible";
  }
}

export function findExerciseDocumentIssues(
  items: readonly ExerciseDocumentSource[],
  options: {
    probe: DocumentProbe;
    toFilePath: (href: string) => string;
  },
): ExerciseDocumentIssue[] {
  const issues: ExerciseDocumentIssue[] = [];

  for (const item of items) {
    const documents: { kind: ExerciseDocumentKind; document: ExercisePdfLike }[] = [
      { kind: "statement", document: item.statement },
    ];
    if (item.correction) {
      documents.push({ kind: "correction", document: item.correction });
    }

    for (const { kind, document } of documents) {
      const label = documentKindLabel(kind);
      const href = document?.href ?? "";

      if (!isLocalPdfHref(href)) {
        issues.push({
          exerciseId: item.id,
          kind,
          href,
          path: "",
          message: `chemin de ${label} invalide « ${href} » (PDF local attendu).`,
        });
        continue;
      }

      const path = options.toFilePath(href);
      if (!options.probe.isFile(path)) {
        issues.push({
          exerciseId: item.id,
          kind,
          href,
          path,
          message: `fichier de ${label} introuvable.`,
        });
        continue;
      }

      const head = options.probe.readHead(path, 1024);
      if (head === null) {
        issues.push({
          exerciseId: item.id,
          kind,
          href,
          path,
          message: `fichier de ${label} illisible.`,
        });
        continue;
      }

      if (!head.includes(PDF_SIGNATURE)) {
        issues.push({
          exerciseId: item.id,
          kind,
          href,
          path,
          message: `le fichier de ${label} n'est pas un PDF valide (signature « ${PDF_SIGNATURE} » absente).`,
        });
      }
    }
  }

  return issues;
}

export function formatExerciseDocumentIssues(
  issues: readonly ExerciseDocumentIssue[],
): string {
  return [
    `Validation des PDF d'exercices échouée (${issues.length} problème(s)) :`,
    ...issues.map(
      (issue) =>
        `- exercice « ${issue.exerciseId} » (${documentKindLabel(issue.kind)}) : ${issue.message} ${
          issue.path || issue.href
        }`,
    ),
  ].join("\n");
}
