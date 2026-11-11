/**
 * Données de la section POV.
 *
 * Aucune ressource n'est inventée : ce tableau reste vide tant qu'un contenu
 * réel n'a pas été fourni. Pour publier une ressource, ajouter un objet
 * conforme au type `PovResource` ci-dessous ; la page /pov s'adapte
 * automatiquement (grille de cartes ou état vide professionnel).
 */
export type PovFormat = "PDF" | "Article" | "Lien" | "Vidéo";

export type PovResource = {
  id: string;
  title: string;
  description: string;
  /** Catégorie éditoriale libre, affichée comme étiquette sur la carte. */
  category: string;
  format: PovFormat;
  /** Chemin interne (`/documents/...`) ou URL externe (`https://...`). */
  href: string;
  /** Date de publication au format ISO (AAAA-MM-JJ), facultative. */
  publishedAt?: string;
};

export const povResources: PovResource[] = [];
