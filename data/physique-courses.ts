/**
 * Catalogue des 27 cours de physique réellement publiés dans
 * `public/documents/physique/`.
 *
 * Chaque entrée associe explicitement un fichier PDF à son intitulé affiché.
 * Les noms de fichiers sont figés : ils forment les URLs de téléchargement et
 * ne doivent jamais être renommés. Les intitulés, eux, sont rédigés en français
 * accentué pour l'affichage et le référencement. Le numéro de chapitre est
 * vérifié au chargement du module afin qu'aucun titre ne puisse être rattaché
 * au mauvais PDF.
 */

const physiqueCatalog = [
  {
    fileName: "01_Changements_de_referentiels.pdf",
    title: "01 Changements de référentiels",
  },
  {
    fileName: "02_Dynamique_referentiel_non_galileen.pdf",
    title: "02 Dynamique en référentiel non galiléen",
  },
  {
    fileName: "03_Frottement_solide.pdf",
    title: "03 Frottement solide",
  },
  {
    fileName: "04_Signaux_periodiques_filtrage.pdf",
    title: "04 Signaux périodiques et filtrage",
  },
  {
    fileName: "05_Electronique_numerique.pdf",
    title: "05 Électronique numérique",
  },
  {
    fileName: "06_Modele_scalaire_ondes_lumineuses.pdf",
    title: "06 Modèle scalaire des ondes lumineuses",
  },
  {
    fileName: "07_Interferences_2_ondes.pdf",
    title: "07 Interférences à 2 ondes",
  },
  {
    fileName: "08_Trous_dYoung.pdf",
    title: "08 Trous d'Young",
  },
  {
    fileName: "09_Interferometre_de_Michelson.pdf",
    title: "09 Interféromètre de Michelson",
  },
  {
    fileName: "10_Interferences_N_ondes.pdf",
    title: "10 Interférences à N ondes",
  },
  {
    fileName: "11_Champ_electrostatique.pdf",
    title: "11 Champ électrostatique",
  },
  {
    fileName: "12_Exemples_champs_electrostatiques.pdf",
    title: "12 Exemples de champs électrostatiques",
  },
  {
    fileName: "13_Dipole_electrostatique.pdf",
    title: "13 Dipôle électrostatique",
  },
  {
    fileName: "14_Champ_magnetostatique.pdf",
    title: "14 Champ magnétostatique",
  },
  {
    fileName: "15_Dipole_magnetique.pdf",
    title: "15 Dipôle magnétique",
  },
  {
    fileName: "16_Equations_de_Maxwell.pdf",
    title: "16 Équations de Maxwell",
  },
  {
    fileName: "17_Energie_champ_electromagnetique.pdf",
    title: "17 Énergie du champ électromagnétique",
  },
  {
    fileName: "18_OEM_dans_le_vide.pdf",
    title: "18 Ondes électromagnétiques dans le vide",
  },
  {
    fileName: "19_OEM_plasma_dispersion.pdf",
    title: "19 Dispersion des ondes électromagnétiques dans un plasma",
  },
  {
    fileName: "20_OEM_conducteur_reflexion.pdf",
    title: "20 Réflexion des ondes électromagnétiques sur un conducteur",
  },
  {
    fileName: "21_Rayonnement_dipolaire.pdf",
    title: "21 Rayonnement dipolaire",
  },
  {
    fileName: "22_Systemes_ouverts_stationnaire.pdf",
    title: "22 Systèmes ouverts en régime stationnaire",
  },
  {
    fileName: "23_Transferts_thermiques.pdf",
    title: "23 Transferts thermiques",
  },
  {
    fileName: "24_Introduction_mecanique_quantique.pdf",
    title: "24 Introduction à la mécanique quantique",
  },
  {
    fileName: "25_Particule_quantique_libre.pdf",
    title: "25 Particule quantique libre",
  },
  {
    fileName: "26_Particule_quantique_potentiel.pdf",
    title: "26 Particule quantique dans un potentiel",
  },
  {
    fileName: "27_Thermodynamique_statistique.pdf",
    title: "27 Thermodynamique statistique",
  },
] as const;

export const physiqueCourseTitles = physiqueCatalog.map(({ title }) => title);

/** Union littérale des chapitres de physique autorisés. */
export type PhysicsChapter = (typeof physiqueCourseTitles)[number];

/** Intitulé brut déduit d'un nom de fichier, sans accents (diagnostic). */
export function titleFromPhysiqueFile(fileName: string) {
  return fileName.replace(/\.pdf$/, "").replaceAll("_", " ");
}

export const physiqueCourses = physiqueCatalog.map(({ fileName, title }) => {
  const chapterNumber = titleFromPhysiqueFile(fileName).slice(0, 2);
  if (!/^\d{2}$/.test(chapterNumber) || !title.startsWith(`${chapterNumber} `)) {
    throw new Error(
      `physique-courses: incohérence pour « ${fileName} » — le titre « ${title} » ne commence pas par le numéro de chapitre « ${chapterNumber} ».`,
    );
  }
  return {
    fileName,
    title,
    href: `/documents/physique/${fileName}`,
  };
});
