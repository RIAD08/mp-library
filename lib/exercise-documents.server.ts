import { closeSync, openSync, readSync, statSync } from "node:fs";
import { join } from "node:path";

import {
  findExerciseDocumentIssues,
  formatExerciseDocumentIssues,
  type DocumentProbe,
  type ExerciseDocumentSource,
} from "@/lib/exercise-documents";

/**
 * Adaptateur disque de la validation des PDF.
 *
 * Ce module est importé uniquement par des composants serveur : il lit les
 * fichiers de `public/` au moment du build. Aucun appel réseau n'est effectué.
 */

const publicDirectory = join(process.cwd(), "public");

export function exerciseDocumentPath(href: string): string {
  return join(publicDirectory, href);
}

const nodeProbe: DocumentProbe = {
  isFile(path) {
    try {
      return statSync(path).isFile();
    } catch {
      return false;
    }
  },
  readHead(path, length) {
    let descriptor: number | undefined;
    try {
      descriptor = openSync(path, "r");
      const buffer = Buffer.alloc(length);
      const read = readSync(descriptor, buffer, 0, length, 0);
      return buffer.subarray(0, read).toString("latin1");
    } catch {
      return null;
    } finally {
      if (descriptor !== undefined) {
        closeSync(descriptor);
      }
    }
  },
};

export function assertExerciseDocuments(
  items: readonly ExerciseDocumentSource[],
): void {
  const issues = findExerciseDocumentIssues(items, {
    probe: nodeProbe,
    toFilePath: exerciseDocumentPath,
  });

  if (issues.length > 0) {
    throw new Error(formatExerciseDocumentIssues(issues));
  }
}
