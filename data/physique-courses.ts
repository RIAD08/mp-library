/**
 * Catalogue des 27 cours de physique réellement publiés dans
 * `public/documents/physique/`.
 *
 * `physiqueFileNames` reste la source de vérité des fichiers. La liste
 * `physiqueCourseTitles` fournit l'union littérale `PhysicsChapter` qui type
 * les chapitres d'exercices de physique. L'invariant ci-dessous garantit que
 * les deux listes restent alignées : toute divergence échoue immédiatement avec
 * un message explicite plutôt que de produire un chapitre fantôme.
 */

const physiqueFileNames = [
  "01_Changements_de_referentiels.pdf",
  "02_Dynamique_referentiel_non_galileen.pdf",
  "03_Frottement_solide.pdf",
  "04_Signaux_periodiques_filtrage.pdf",
  "05_Electronique_numerique.pdf",
  "06_Modele_scalaire_ondes_lumineuses.pdf",
  "07_Interferences_2_ondes.pdf",
  "08_Trous_dYoung.pdf",
  "09_Interferometre_de_Michelson.pdf",
  "10_Interferences_N_ondes.pdf",
  "11_Champ_electrostatique.pdf",
  "12_Exemples_champs_electrostatiques.pdf",
  "13_Dipole_electrostatique.pdf",
  "14_Champ_magnetostatique.pdf",
  "15_Dipole_magnetique.pdf",
  "16_Equations_de_Maxwell.pdf",
  "17_Energie_champ_electromagnetique.pdf",
  "18_OEM_dans_le_vide.pdf",
  "19_OEM_plasma_dispersion.pdf",
  "20_OEM_conducteur_reflexion.pdf",
  "21_Rayonnement_dipolaire.pdf",
  "22_Systemes_ouverts_stationnaire.pdf",
  "23_Transferts_thermiques.pdf",
  "24_Introduction_mecanique_quantique.pdf",
  "25_Particule_quantique_libre.pdf",
  "26_Particule_quantique_potentiel.pdf",
  "27_Thermodynamique_statistique.pdf",
] as const;

export const physiqueCourseTitles = [
  "01 Changements de referentiels",
  "02 Dynamique referentiel non galileen",
  "03 Frottement solide",
  "04 Signaux periodiques filtrage",
  "05 Electronique numerique",
  "06 Modele scalaire ondes lumineuses",
  "07 Interferences 2 ondes",
  "08 Trous dYoung",
  "09 Interferometre de Michelson",
  "10 Interferences N ondes",
  "11 Champ electrostatique",
  "12 Exemples champs electrostatiques",
  "13 Dipole electrostatique",
  "14 Champ magnetostatique",
  "15 Dipole magnetique",
  "16 Equations de Maxwell",
  "17 Energie champ electromagnetique",
  "18 OEM dans le vide",
  "19 OEM plasma dispersion",
  "20 OEM conducteur reflexion",
  "21 Rayonnement dipolaire",
  "22 Systemes ouverts stationnaire",
  "23 Transferts thermiques",
  "24 Introduction mecanique quantique",
  "25 Particule quantique libre",
  "26 Particule quantique potentiel",
  "27 Thermodynamique statistique",
] as const;

/** Union littérale des chapitres de physique autorisés. */
export type PhysicsChapter = (typeof physiqueCourseTitles)[number];

export function titleFromPhysiqueFile(fileName: string) {
  return fileName.replace(/\.pdf$/, "").replaceAll("_", " ");
}

if (physiqueCourseTitles.length !== physiqueFileNames.length) {
  throw new Error(
    `physique-courses: ${physiqueCourseTitles.length} titres déclarés pour ${physiqueFileNames.length} fichiers PDF.`,
  );
}

export const physiqueCourses = physiqueFileNames.map((fileName, index) => {
  const title: PhysicsChapter | undefined = physiqueCourseTitles[index];
  if (title === undefined) {
    throw new Error(`physique-courses: aucun titre déclaré pour « ${fileName} ».`);
  }
  const derived = titleFromPhysiqueFile(fileName);
  if (derived !== title) {
    throw new Error(
      `physique-courses: incohérence pour « ${fileName} » — titre déclaré « ${title} », titre déduit « ${derived} ».`,
    );
  }
  return {
    fileName,
    title,
    href: `/documents/physique/${fileName}`,
  };
});
