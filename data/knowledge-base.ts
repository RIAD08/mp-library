/**
 * Base de connaissances pédagogique — architecture uniquement (phase 2.32).
 *
 * Aucune entrée n'est publiée tant qu'une définition, un théorème ou une
 * propriété n'a pas été vérifié à partir d'une source réelle (cours essentiel
 * ou résumé publié, avec page de référence). Ne jamais remplir ces tableaux
 * avec du contenu inventé ou généré sans source.
 */

export type KnowledgeKind = "Définition" | "Théorème" | "Propriété" | "Notation";
export type KnowledgeVerificationStatus =
  | "Document officiel"
  | "Correction vérifiée"
  | "Contribution communautaire vérifiée"
  | "Non vérifié";

export interface KnowledgeEntry {
  id: string;
  kind: KnowledgeKind;
  title: string;
  statement: string;
  conditions?: string;
  /** Identifiant de chapitre essentiel (voir `data/chapter-profiles.ts`). */
  chapterId: string;
  /** Source vérifiée : nom du document et page, ex. « 02-reduction-….pdf, p. 12 ». */
  sourceDocument: string;
  sourcePage?: number;
  verificationStatus: KnowledgeVerificationStatus;
}

export interface CommonMistake {
  id: string;
  category:
    | "Erreur de calcul"
    | "Erreur de raisonnement"
    | "Hypothèse manquante"
    | "Théorème mal appliqué"
    | "Rédaction de preuve";
  description: string;
  chapterId: string;
  sourceDocument: string;
  verificationStatus: KnowledgeVerificationStatus;
}

/**
 * Catalogue vide à ce stade : le contenu vérifié requis est documenté dans
 * `PHASE_2_32_COMPLETE_STUDY_PLATFORM_REPORT.md`. Les types ci-dessus
 * définissent le schéma auquel toute future entrée devra se conformer
 * (source + page + statut obligatoires).
 */
export const knowledgeEntries: KnowledgeEntry[] = [];
export const commonMistakes: CommonMistake[] = [];
