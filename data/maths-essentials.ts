/**
 * Catalogue des 18 cours essentiels de Mathématiques (chapitres complets).
 *
 * Fichiers d'origine (non modifiés, phase 2.31A.1) :
 * `Mathematics/Cours_essentiels/<sourceFileName>` — issus du découpage du
 * PDF complet, sans modification de contenu.
 *
 * Ils ne sont **pas** copiés dans `public/` (les fichiers découpés pèsent
 * ~1,4 Go au total par duplication de ressources) : la route locale
 * `/api/maths-essentiels/<fileName>` les sert en lecture seule depuis
 * `Mathematics/Cours_essentiels/`. `fileName` est le slug intégré ASCII ;
 * `sourceFileName` est le nom exact sur disque.
 */

export interface MathsEssentialEntry {
  num: number;
  title: string;
  sourceFileName: string;
  fileName: string;
  pages: number;
  pdfPages: string;
}

const mathsEssentialCatalog: MathsEssentialEntry[] = [
  { num: 1, title: "Groupes, anneaux, arithmétique, algèbres", sourceFileName: "01 - Groupes, anneaux, arithmétique, algèbres.pdf", fileName: "01-groupes-anneaux-arithmetique-algebres.pdf", pages: 62, pdfPages: "11-72" },
  { num: 2, title: "Réduction des endomorphismes", sourceFileName: "02 - Réduction des endomorphismes.pdf", fileName: "02-reduction-des-endomorphismes.pdf", pages: 90, pdfPages: "73-162" },
  { num: 3, title: "Fonctions convexes", sourceFileName: "03 - Fonctions convexes.pdf", fileName: "03-fonctions-convexes.pdf", pages: 34, pdfPages: "163-196" },
  { num: 4, title: "Espaces vectoriels normés", sourceFileName: "04 - Espaces vectoriels normés.pdf", fileName: "04-espaces-vectoriels-normes.pdf", pages: 68, pdfPages: "197-264" },
  { num: 5, title: "Limites, continuité", sourceFileName: "05 - Limites, continuité.pdf", fileName: "05-limites-continuite.pdf", pages: 34, pdfPages: "265-298" },
  { num: 6, title: "Compacité, connexité, dimension finie", sourceFileName: "06 - Compacité, connexité, dimension finie.pdf", fileName: "06-compacite-connexite-dimension-finie.pdf", pages: 54, pdfPages: "299-352" },
  { num: 7, title: "Fonctions vectorielles de la variable réelle", sourceFileName: "07 - Fonctions vectorielles de la variable réelle.pdf", fileName: "07-fonctions-vectorielles-variable-reelle.pdf", pages: 56, pdfPages: "353-408" },
  { num: 8, title: "Séries numériques et vectorielles", sourceFileName: "08 - Séries numériques et vectorielles.pdf", fileName: "08-series-numeriques-vectorielles.pdf", pages: 48, pdfPages: "409-456" },
  { num: 9, title: "Familles sommables", sourceFileName: "09 - Familles sommables.pdf", fileName: "09-familles-sommables.pdf", pages: 44, pdfPages: "457-500" },
  { num: 10, title: "Suites et séries de fonctions", sourceFileName: "10 - Suites et séries de fonctions.pdf", fileName: "10-suites-et-series-de-fonctions.pdf", pages: 90, pdfPages: "501-590" },
  { num: 11, title: "Séries entières", sourceFileName: "11 - Séries entières.pdf", fileName: "11-series-entieres.pdf", pages: 82, pdfPages: "591-672" },
  { num: 12, title: "Intégration sur un intervalle quelconque", sourceFileName: "12 - Intégration sur un intervalle quelconque.pdf", fileName: "12-integration-intervalle-quelconque.pdf", pages: 60, pdfPages: "673-732" },
  { num: 13, title: "Convergence dominée et applications", sourceFileName: "13 - Convergence dominée et applications.pdf", fileName: "13-convergence-dominee-applications.pdf", pages: 72, pdfPages: "733-804" },
  { num: 14, title: "Espaces préhilbertiens et euclidiens", sourceFileName: "14 - Espaces préhilbertiens et euclidiens.pdf", fileName: "14-espaces-prehilbertiens-euclidiens.pdf", pages: 50, pdfPages: "805-854" },
  { num: 15, title: "Espaces probabilisés", sourceFileName: "15 - Espaces probabilisés.pdf", fileName: "15-espaces-probabilises.pdf", pages: 46, pdfPages: "855-900" },
  { num: 16, title: "Variables aléatoires discrètes", sourceFileName: "16 - Variables aléatoires discrètes.pdf", fileName: "16-variables-aleatoires-discretes.pdf", pages: 120, pdfPages: "901-1020" },
  { num: 17, title: "Équations différentielles linéaires", sourceFileName: "17 - Équations différentielles linéaires.pdf", fileName: "17-equations-differentielles-lineaires.pdf", pages: 86, pdfPages: "1021-1106" },
  { num: 18, title: "Calcul différentiel", sourceFileName: "18 - Calcul différentiel.pdf", fileName: "18-calcul-differentiel.pdf", pages: 100, pdfPages: "1107-1206" },
];

/**
 * Base externe optionnelle des essentiels (Phase 2.41, préparation hébergement) :
 * si `NEXT_PUBLIC_MATHS_ESSENTIALS_BASE_URL` est définie (ex. bucket public R2),
 * les liens pointent vers `${base}/${fileName}` ; sinon route API locale
 * (comportement actuel inchangé, aucun upload effectué).
 */
const RELEASE_BASE_URL =
  "https://github.com/RIAD08/mp-library/releases/download/maths-essentials-v1";

const mathsEssentialsBaseUrl = (
  process.env.NEXT_PUBLIC_MATHS_ESSENTIALS_BASE_URL ??
  (process.env.NODE_ENV === "production" ? RELEASE_BASE_URL : undefined)
)?.replace(/\/$/, "");

export const mathsEssentials = mathsEssentialCatalog.map((entry) => ({
  ...entry,
  href: mathsEssentialsBaseUrl
    ? `${mathsEssentialsBaseUrl}/${entry.fileName}`
    : `/api/maths-essentiels/${entry.fileName}`,
}));

export const mathsEssentialsByFileName = new Map(
  mathsEssentials.map((entry) => [entry.fileName, entry]),
);
