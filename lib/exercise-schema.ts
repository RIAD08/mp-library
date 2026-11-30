/**
 * Validation runtime des données d'exercices.
 *
 * Le typage TypeScript garantit déjà les catégories autorisées, mais ces
 * données peuvent provenir d'un futur import (JSON, CMS) ou d'un cast. Ce
 * module vérifie donc la structure réelle et refuse explicitement toute donnée
 * invalide, avec l'identifiant de l'exercice concerné.
 *
 * Module pur (aucun import), testable avec `node --test`.
 */

export type ExerciseTaxonomy = {
  mathCategories: readonly string[];
  physicsChapters: readonly string[];
  competitions: readonly string[];
  /** Parties autorisées en mathématiques (défaut : `mathCategories`). */
  mathParts?: readonly string[];
  /** Parties autorisées en physique. */
  physicsParts?: readonly string[];
  /** Part attendue pour chaque chapitre de physique. */
  physicsChapterParts?: Readonly<Record<string, string>>;
};

export type ExerciseSchemaIssue = {
  exerciseId: string;
  message: string;
};

const allowedSubjects = ["maths", "physique"] as const;
const allowedFilieres = ["MP", "MP*"] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isOneOf(value: string, allowed: readonly string[]): boolean {
  return allowed.some((candidate) => candidate === value);
}

function isPlausibleYear(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1900 &&
    value <= 2999
  );
}

function isPdfPath(value: string): boolean {
  return (
    /^\/documents\/[^\s]+\.pdf$/i.test(value) &&
    !value.includes("..") &&
    !value.includes("\\") &&
    !value.includes("://")
  );
}

function collectPdfIssues(value: unknown, label: string): string[] {
  if (!isRecord(value)) {
    return [`${label} : objet { href, fileName } attendu.`];
  }
  const issues: string[] = [];
  if (!isNonEmptyString(value.href)) {
    issues.push(`${label} : champ « href » manquant ou vide.`);
  } else if (!isPdfPath(value.href)) {
    issues.push(
      `${label} : href « ${value.href} » invalide (PDF local sous /documents/ attendu, sans « .. » ni URL externe).`,
    );
  }
  if (!isNonEmptyString(value.fileName)) {
    issues.push(`${label} : champ « fileName » manquant ou vide.`);
  } else if (!/\.pdf$/i.test(value.fileName)) {
    issues.push(`${label} : fileName « ${value.fileName} » doit se terminer par .pdf.`);
  }
  return issues;
}

export function findExerciseSchemaIssues(
  items: readonly unknown[],
  taxonomy: ExerciseTaxonomy,
): ExerciseSchemaIssue[] {
  const issues: ExerciseSchemaIssue[] = [];
  const seenIds = new Set<string>();

  items.forEach((item, index) => {
    const fallbackId = `#${index}`;
    if (!isRecord(item)) {
      issues.push({
        exerciseId: fallbackId,
        message: "objet exercice attendu.",
      });
      return;
    }

    const id = isNonEmptyString(item.id) ? item.id : fallbackId;
    const push = (message: string) => issues.push({ exerciseId: id, message });

    if (!isNonEmptyString(item.id)) {
      push("champ « id » manquant ou vide.");
    } else if (seenIds.has(id)) {
      push(`identifiant « ${id} » en double.`);
    } else {
      seenIds.add(id);
    }

    if (!isNonEmptyString(item.title)) {
      push("champ « title » manquant ou vide.");
    }

    if (!isNonEmptyString(item.subject)) {
      push("champ « subject » manquant.");
    } else if (!isOneOf(item.subject, allowedSubjects)) {
      push(
        `matière « ${item.subject} » invalide (attendu : ${allowedSubjects.join(", ")}).`,
      );
    } else if (item.subject === "maths") {
      if (
        !isNonEmptyString(item.category) ||
        !isOneOf(item.category, taxonomy.mathCategories)
      ) {
        push(
          `catégorie « ${String(item.category)} » invalide pour la matière « maths » (attendu : ${taxonomy.mathCategories.join(", ")}).`,
        );
      }
    } else if (
      !isNonEmptyString(item.category) ||
      !isOneOf(item.category, taxonomy.physicsChapters)
    ) {
      push(
        `catégorie « ${String(item.category)} » invalide pour la matière « physique » (chapitre absent du catalogue des cours de physique publiés).`,
      );
    }

    if (!isNonEmptyString(item.part)) {
      push("champ « part » manquant ou vide.");
    } else if (item.subject === "maths") {
      const mathParts = taxonomy.mathParts ?? taxonomy.mathCategories;
      if (!isOneOf(item.part, mathParts)) {
        push(
          `partie « ${item.part} » invalide en mathématiques (attendu : ${mathParts.join(", ")}).`,
        );
      } else if (
        isNonEmptyString(item.category) &&
        isOneOf(item.category, mathParts) &&
        item.part !== item.category
      ) {
        push(
          `partie « ${item.part} » incohérente avec la catégorie « ${String(item.category)} » (elles doivent être identiques en mathématiques).`,
        );
      }
    } else if (item.subject === "physique") {
      if (
        taxonomy.physicsParts &&
        !isOneOf(item.part, taxonomy.physicsParts)
      ) {
        push(
          `partie « ${item.part} » invalide en physique (attendu : ${taxonomy.physicsParts.join(", ")}).`,
        );
      }
      const expectedPart =
        taxonomy.physicsChapterParts?.[String(item.category)];
      if (expectedPart !== undefined && item.part !== expectedPart) {
        push(
          `partie « ${item.part} » incohérente avec le chapitre « ${String(item.category)} » (attendu : « ${expectedPart} »).`,
        );
      }
    }

    if (
      !isNonEmptyString(item.competition) ||
      !isOneOf(item.competition, taxonomy.competitions)
    ) {
      push(
        `concours « ${String(item.competition)} » invalide (attendu : ${taxonomy.competitions.join(", ")}).`,
      );
    }

    if (item.competitions !== undefined) {
      if (!Array.isArray(item.competitions) || item.competitions.length === 0) {
        push("champ « competitions » invalide (tableau non vide attendu).");
      } else {
        const seenCompetitions = new Set<string>();
        item.competitions.forEach((competition) => {
          if (
            !isNonEmptyString(competition) ||
            !isOneOf(competition, taxonomy.competitions)
          ) {
            push(
              `concours « ${String(competition)} » invalide dans « competitions » (attendu : ${taxonomy.competitions.join(", ")}).`,
            );
          } else if (seenCompetitions.has(competition)) {
            push(`concours « ${competition} » en double dans « competitions ».`);
          } else {
            seenCompetitions.add(competition);
          }
        });
        if (
          isNonEmptyString(item.competition) &&
          !item.competitions.includes(item.competition)
        ) {
          push(
            `le concours principal « ${item.competition} » doit figurer dans « competitions ».`,
          );
        }
      }
    }

    if (item.year !== undefined) {
      if (!isPlausibleYear(item.year)) {
        push(`année « ${String(item.year)} » invalide (entier attendu).`);
      }
    }

    if (item.years !== undefined) {
      if (!Array.isArray(item.years) || item.years.length === 0) {
        push("champ « years » invalide (tableau non vide attendu).");
      } else {
        const seenYears = new Set<number>();
        item.years.forEach((year) => {
          if (!isPlausibleYear(year)) {
            push(`année « ${String(year)} » invalide dans « years » (entier attendu).`);
          } else if (seenYears.has(year)) {
            push(`année « ${year} » en double dans « years ».`);
          } else {
            seenYears.add(year);
          }
        });
      }
    }

    if (item.year !== undefined && item.years !== undefined) {
      push(
        "champs « year » et « years » présents ensemble : utiliser l'un ou l'autre.",
      );
    }

    if (
      item.filiere !== undefined &&
      (typeof item.filiere !== "string" || !isOneOf(item.filiere, allowedFilieres))
    ) {
      push(
        `filière « ${String(item.filiere)} » invalide (attendu : ${allowedFilieres.join(", ")}).`,
      );
    }

    if (item.chapter !== undefined && !isNonEmptyString(item.chapter)) {
      push("champ « chapter » présent mais vide.");
    }

    if (item.description !== undefined && typeof item.description !== "string") {
      push("champ « description » invalide (chaîne attendue).");
    }

    if (
      item.statementNote !== undefined &&
      !isNonEmptyString(item.statementNote)
    ) {
      push("champ « statementNote » présent mais vide (chaîne non vide attendue).");
    }

    issues.push(
      ...collectPdfIssues(item.statement, "énoncé").map((message) => ({
        exerciseId: id,
        message,
      })),
    );

    if (item.correction !== undefined) {
      issues.push(
        ...collectPdfIssues(item.correction, "corrigé").map((message) => ({
          exerciseId: id,
          message,
        })),
      );
    }
  });

  return issues;
}

export function formatExerciseSchemaIssues(
  issues: readonly ExerciseSchemaIssue[],
): string {
  return [
    `Données d'exercices invalides (${issues.length} problème(s)) :`,
    ...issues.map((issue) => `- exercice « ${issue.exerciseId} » : ${issue.message}`),
  ].join("\n");
}

export function assertExerciseSchema(
  items: readonly unknown[],
  taxonomy: ExerciseTaxonomy,
): void {
  const issues = findExerciseSchemaIssues(items, taxonomy);
  if (issues.length > 0) {
    throw new Error(formatExerciseSchemaIssues(issues));
  }
}
