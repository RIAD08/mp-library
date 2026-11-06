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

export function titleFromPhysiqueFile(fileName: string) {
  return fileName.replace(/\.pdf$/, "").replaceAll("_", " ");
}

export const physiqueCourses = physiqueFileNames.map((fileName) => ({
  fileName,
  title: titleFromPhysiqueFile(fileName),
  href: `/documents/physique/${fileName}`,
}));
