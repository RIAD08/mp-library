/**
 * Cartographie du programme — construite uniquement depuis les catalogues
 * vérifiés du dépôt (cours essentiels, résumés, exercices publiés).
 *
 * Provenance des relations :
 * - `catalogue-ressources` : association résumé/exercice ↔ chapitre relevée
 *   dans les données (statut vérifié par le catalogue et le build).
 * - `inference-plateforme` : regroupement de même partie (Physique, table
 *   `physicsChapterParts` du dépôt) — inférence de la plateforme, jamais
 *   présentée comme programme officiel.
 * - `programme-officiel` : **aucune relation** n'est revendiquée à ce niveau
 *   dans cette phase (aucun texte officiel de programme n'est présent dans
 *   le dépôt) ; les prérequis sont donc vides et affichés « Non disponible ».
 */
import { chapterProfiles, type ChapterProfile } from "./chapter-profiles.ts";
import { physiqueCourses } from "./physique-courses.ts";
import {
  exercises as publishedExercises,
  physicsChapterParts,
} from "./exercises.ts";

export type RelationshipProvenance =
  | "programme-officiel"
  | "catalogue-ressources"
  | "inference-plateforme";

export interface CurriculumRelationship {
  fromId: string;
  toId: string;
  kind: "meme-partie";
  provenance: RelationshipProvenance;
  status: "inférée";
}

export interface CurriculumNode {
  profile: ChapterProfile;
  part: string | null;
  hasSummary: boolean;
  summaryCount: number;
  exerciseCount: number;
  /** Exercices associés porteurs d'un concours (tous les exercices catalogués). */
  concoursCount: number;
  prerequisites: CurriculumRelationship[];
  relatedIds: string[];
}

function physiquePartFor(num: number, title: string): string | null {
  const course = physiqueCourses.find((c) => c.title === `${String(num).padStart(2, "0")} ${title}`);
  if (!course) return null;
  return physicsChapterParts[course.title] ?? null;
}

export const curriculumNodes: CurriculumNode[] = chapterProfiles.map((profile) => {
  const part =
    profile.subject === "physique"
      ? physiquePartFor(profile.num, profile.title)
      : null;
  return {
    profile,
    part,
    hasSummary: profile.summaries.length > 0,
    summaryCount: profile.summaries.length,
    exerciseCount: profile.exercises.length,
    concoursCount: profile.exercises.filter(({ exercise }) => Boolean(exercise.competition)).length,
    prerequisites: [],
    relatedIds: [],
  };
});

// Relations « même partie » (Physique uniquement) : voisines dans l'ordre du catalogue.
const relationships: CurriculumRelationship[] = [];
const byPart = new Map<string, CurriculumNode[]>();
for (const node of curriculumNodes) {
  if (!node.part) continue;
  const list = byPart.get(node.part) ?? [];
  list.push(node);
  byPart.set(node.part, list);
}
for (const [part, nodes] of byPart.entries()) {
  void part;
  const sorted = [...nodes].sort((a, b) => a.profile.num - b.profile.num);
  for (let i = 0; i < sorted.length - 1; i++) {
    const from = sorted[i];
    const to = sorted[i + 1];
    relationships.push({
      fromId: from.profile.id,
      toId: to.profile.id,
      kind: "meme-partie",
      provenance: "inference-plateforme",
      status: "inférée",
    });
    from.relatedIds.push(to.profile.id);
    to.relatedIds.push(from.profile.id);
  }
}

export const curriculumRelationships: CurriculumRelationship[] = relationships;

export function getCurriculumNode(id: string): CurriculumNode | undefined {
  return curriculumNodes.find((n) => n.profile.id === id);
}

/** Conserve le décompte d'exercices publiés pour les tests d'intégrité. */
export const publishedExerciseCount = publishedExercises.length;

/* ---------------- Disposition « galaxie » (présentation uniquement) ---------------- */

export interface GalaxyGroup {
  id: string;
  label: string;
  color: string;
  centerX: number;
  centerY: number;
  radiusX: number;
  radiusY: number;
}

export interface GalaxyNodeLayout {
  nodeId: string;
  groupId: string;
  x: number; // pourcentage du canevas
  y: number;
}

const GALAXY_COLORS = ["#7c3aed", "#2563eb", "#0891b2", "#6366f1", "#a855f7", "#0ea5e9"];

/**
 * Groupes visuels déterministes :
 * - Physique : parties du catalogue (`physicsChapterParts` du dépôt).
 * - Mathématiques : deux blocs de numérotation du catalogue
 *   (présentation uniquement — aucune classification disciplinaire revendiquée).
 */
export function getGalaxyGroups(subject: "maths" | "physique"): GalaxyGroup[] {
  if (subject === "maths") {
    return [
      { id: "maths-bloc-1", label: "Chapitres 01–09 · premier bloc du catalogue", color: GALAXY_COLORS[0], centerX: 27, centerY: 38, radiusX: 17, radiusY: 24 },
      { id: "maths-bloc-2", label: "Chapitres 10–18 · second bloc du catalogue", color: GALAXY_COLORS[1], centerX: 73, centerY: 60, radiusX: 17, radiusY: 24 },
    ];
  }
  const parts = [...new Set(curriculumNodes.filter((n) => n.profile.subject === "physique").map((n) => n.part).filter((p): p is string => Boolean(p)))];
  return parts.map((part, i) => {
    const angle = ((i * 360) / parts.length - 90) * (Math.PI / 180);
    return {
      id: `physique-${part}`,
      label: part,
      color: GALAXY_COLORS[i % GALAXY_COLORS.length],
      centerX: 50 + 33 * Math.cos(angle),
      centerY: 48 + 24 * Math.sin(angle),
      radiusX: 13,
      radiusY: 14,
    };
  });
}

function groupForNode(node: CurriculumNode, groups: GalaxyGroup[]): GalaxyGroup {
  if (node.profile.subject === "maths") {
    return node.profile.num <= 9 ? groups[0] : groups[1];
  }
  return (
    groups.find((g) => g.id === `physique-${node.part ?? ""}`) ??
    groups[0]
  );
}

/** Positions déterministes (0–100 %) des nœuds d'une matière sur la carte. */
export function layoutCurriculumNodes(
  subject: "maths" | "physique",
): GalaxyNodeLayout[] {
  const groups = getGalaxyGroups(subject);
  const nodes = curriculumNodes
    .filter((n) => n.profile.subject === subject)
    .sort((a, b) => a.profile.num - b.profile.num);
  const byGroup = new Map<string, typeof nodes>();
  for (const node of nodes) {
    const group = groupForNode(node, groups);
    byGroup.set(group.id, [...(byGroup.get(group.id) ?? []), node]);
  }
  const layouts: GalaxyNodeLayout[] = [];
  for (const group of groups) {
    const groupNodes = byGroup.get(group.id) ?? [];
    groupNodes.forEach((node, index) => {
      if (groupNodes.length === 1) {
        layouts.push({ nodeId: node.profile.id, groupId: group.id, x: group.centerX, y: group.centerY });
        return;
      }
      const angle = ((index * 360) / groupNodes.length - 90) * (Math.PI / 180);
      const x = Math.max(4, Math.min(96, group.centerX + group.radiusX * Math.cos(angle)));
      const y = Math.max(6, Math.min(94, group.centerY + group.radiusY * Math.sin(angle)));
      layouts.push({ nodeId: node.profile.id, groupId: group.id, x, y });
    });
  }
  return layouts.sort((a, b) => {
    const na = getCurriculumNode(a.nodeId)?.profile.num ?? 0;
    const nb = getCurriculumNode(b.nodeId)?.profile.num ?? 0;
    return na - nb;
  });
}
