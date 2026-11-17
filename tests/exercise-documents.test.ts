import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  correctionLocation,
  correctionLocationLabel,
  findExerciseDocumentIssues,
  formatExerciseDocumentIssues,
  isLocalPdfHref,
  type DocumentProbe,
  type ExerciseDocumentSource,
} from "../lib/exercise-documents.ts";

const PDF_HEAD = "%PDF-1.7\n";

/** Faux système de fichiers : chemin -> contenu. */
function probeFrom(files: Record<string, string>): DocumentProbe {
  return {
    isFile(path) {
      return Object.hasOwn(files, path);
    },
    readHead(path, length) {
      if (!Object.hasOwn(files, path)) return null;
      return files[path].slice(0, length);
    },
  };
}

const toFilePath = (href: string) => `public${href}`;

function validItem(overrides: Partial<ExerciseDocumentSource> = {}): ExerciseDocumentSource {
  return {
    id: "maths-analyse-cnc-2023",
    statement: {
      href: "/documents/exercices/maths/cnc-2023.pdf",
      fileName: "cnc-2023.pdf",
    },
    ...overrides,
  };
}

describe("isLocalPdfHref", () => {
  test("accepte un chemin local sous /documents/", () => {
    assert.equal(isLocalPdfHref("/documents/exercices/maths/a.pdf"), true);
    assert.equal(isLocalPdfHref("/documents/exercices/maths/a.PDF"), true);
  });

  test("refuse une URL externe, un chemin relatif ou une traversée", () => {
    assert.equal(isLocalPdfHref("https://example.com/a.pdf"), false);
    assert.equal(isLocalPdfHref("documents/a.pdf"), false);
    assert.equal(isLocalPdfHref("/documents/../secret.pdf"), false);
    assert.equal(isLocalPdfHref("/documents/a\\b.pdf"), false);
    assert.equal(isLocalPdfHref("/documents/a.txt"), false);
  });
});

describe("findExerciseDocumentIssues", () => {
  test("énoncé et corrigé valides : aucune erreur", () => {
    const files = {
      "public/documents/exercices/maths/cnc-2023.pdf": PDF_HEAD,
      "public/documents/exercices/maths/cnc-2023-corrige.pdf": PDF_HEAD,
    };
    const issues = findExerciseDocumentIssues(
      [
        validItem({
          correction: {
            href: "/documents/exercices/maths/cnc-2023-corrige.pdf",
            fileName: "cnc-2023-corrige.pdf",
          },
        }),
      ],
      { probe: probeFrom(files), toFilePath },
    );
    assert.deepEqual(issues, []);
  });

  test("énoncé absent du disque : erreur nommant l'exercice et le fichier", () => {
    const issues = findExerciseDocumentIssues([validItem()], {
      probe: probeFrom({}),
      toFilePath,
    });
    assert.equal(issues.length, 1);
    assert.equal(issues[0].exerciseId, "maths-analyse-cnc-2023");
    assert.equal(issues[0].kind, "statement");
    assert.equal(
      issues[0].path,
      "public/documents/exercices/maths/cnc-2023.pdf",
    );
    assert.match(issues[0].message, /introuvable/);
  });

  test("corrigé absent du disque : erreur dédiée", () => {
    const files = {
      "public/documents/exercices/maths/cnc-2023.pdf": PDF_HEAD,
    };
    const issues = findExerciseDocumentIssues(
      [
        validItem({
          correction: {
            href: "/documents/exercices/maths/cnc-2023-corrige.pdf",
            fileName: "cnc-2023-corrige.pdf",
          },
        }),
      ],
      { probe: probeFrom(files), toFilePath },
    );
    assert.equal(issues.length, 1);
    assert.equal(issues[0].kind, "correction");
    assert.match(issues[0].message, /corrigé/);
    assert.match(issues[0].message, /introuvable/);
  });

  test("fichier présent mais non-PDF : erreur de signature", () => {
    const files = {
      "public/documents/exercices/maths/cnc-2023.pdf": "<html>pas un pdf</html>",
    };
    const issues = findExerciseDocumentIssues([validItem()], {
      probe: probeFrom(files),
      toFilePath,
    });
    assert.equal(issues.length, 1);
    assert.match(issues[0].message, /n'est pas un PDF valide/);
  });

  test("chemin externe refusé sans toucher au disque", () => {
    let touched = false;
    const issues = findExerciseDocumentIssues(
      [
        validItem({
          statement: { href: "https://example.com/x.pdf", fileName: "x.pdf" },
        }),
      ],
      {
        probe: {
          isFile() {
            touched = true;
            return true;
          },
          readHead() {
            touched = true;
            return PDF_HEAD;
          },
        },
        toFilePath,
      },
    );
    assert.equal(issues.length, 1);
    assert.match(issues[0].message, /chemin de énoncé invalide/);
    assert.equal(touched, false);
  });

  test("traversée de répertoire refusée", () => {
    const issues = findExerciseDocumentIssues(
      [
        validItem({
          statement: {
            href: "/documents/../secret.pdf",
            fileName: "secret.pdf",
          },
        }),
      ],
      { probe: probeFrom({}), toFilePath },
    );
    assert.equal(issues.length, 1);
    assert.match(issues[0].message, /invalide/);
  });

  test("sans corrigé déclaré : aucune vérification de corrigé", () => {
    const files = {
      "public/documents/exercices/maths/cnc-2023.pdf": PDF_HEAD,
    };
    assert.deepEqual(
      findExerciseDocumentIssues([validItem()], {
        probe: probeFrom(files),
        toFilePath,
      }),
      [],
    );
  });

  test("plusieurs exercices : toutes les erreurs sont agrégées", () => {
    const files = {
      "public/documents/exercices/maths/cnc-2023.pdf": PDF_HEAD,
    };
    const issues = findExerciseDocumentIssues(
      [
        validItem(),
        validItem({
          id: "physique-quantique-ccp-2022",
          statement: {
            href: "/documents/exercices/physique/absent.pdf",
            fileName: "absent.pdf",
          },
        }),
      ],
      { probe: probeFrom(files), toFilePath },
    );
    assert.equal(issues.length, 1);
    assert.equal(issues[0].exerciseId, "physique-quantique-ccp-2022");
  });
});

describe("correctionLocation", () => {
  test("corrigé dans le même PDF", () => {
    const item = validItem({
      correction: {
        href: "/documents/exercices/maths/cnc-2023.pdf",
        fileName: "cnc-2023.pdf",
      },
    });
    assert.equal(correctionLocation(item), "included");
    assert.equal(
      correctionLocationLabel("included"),
      "Corrigé inclus dans le PDF",
    );
  });

  test("corrigé dans un fichier séparé", () => {
    const item = validItem({
      correction: {
        href: "/documents/exercices/maths/cnc-2023-corrige.pdf",
        fileName: "cnc-2023-corrige.pdf",
      },
    });
    assert.equal(correctionLocation(item), "separate");
    assert.equal(
      correctionLocationLabel("separate"),
      "Corrigé dans un PDF séparé",
    );
  });

  test("aucun corrigé", () => {
    assert.equal(correctionLocation(validItem()), "none");
    assert.equal(correctionLocationLabel("none"), "Corrigé non disponible");
  });
});

describe("formatExerciseDocumentIssues", () => {
  test("le message final contient l'exercice, le type et le chemin", () => {
    const issues = findExerciseDocumentIssues([validItem()], {
      probe: probeFrom({}),
      toFilePath,
    });
    const message = formatExerciseDocumentIssues(issues);
    assert.match(message, /Validation des PDF d'exercices échouée/);
    assert.match(message, /maths-analyse-cnc-2023/);
    assert.match(message, /énoncé/);
    assert.match(message, /public\/documents\/exercices\/maths\/cnc-2023.pdf/);
  });
});
