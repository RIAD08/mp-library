/**
 * Catalogue des résumés de cours de physique intégrés au site.
 *
 * Sources d'origine (Desktop, non modifiées) :
 * `C:\Users\hourm\Desktop\resume pc\` (13 PDFs vérifiés un par un).
 * Copies servies par le site :
 * `public/documents/physique/resumes/<fileName>` sous
 * `/documents/physique/resumes/<fileName>`.
 *
 * Les `fileName` intégrés sont normalisés (kebab-case ASCII) ; le champ
 * `sourceFileName` garde le nom d'origine exact pour traçabilité.
 * `essentialCourse` nomme le cours essentiel correspondant lorsque la
 * relation est établie ; `null` signifie « sans correspondance directe »
 * (document transversal conservé et présenté comme tel, jamais forcé).
 */

export type PhysiqueResumeMatching = "confirmée" | "partielle" | "sans correspondance";

export interface PhysiqueResumeEntry {
  fileName: string;
  title: string;
  sourceFileName: string;
  essentialCourse: string | null;
  matching: PhysiqueResumeMatching;
  pages: number;
}

const physiqueResumeCatalog: PhysiqueResumeEntry[] = [
  {
    fileName: "a-retenir-referentiels-non-galileens.pdf",
    title: "À retenir — Référentiels non galiléens",
    sourceFileName: "A RETENIR REF NON GALELIEN.pdf",
    essentialCourse:
      "01 Changements de référentiels ; 02 Dynamique en référentiel non galiléen",
    matching: "partielle",
    pages: 1,
  },
  {
    fileName: "contact-entre-solides.pdf",
    title: "Contact entre solides",
    sourceFileName: "contact_entre_solides.pdf",
    essentialCourse: "03 Frottement solide",
    matching: "confirmée",
    pages: 31,
  },
  {
    fileName: "interferometre-de-michelson.pdf",
    title: "Interféromètre de Michelson",
    sourceFileName: "Cours_Michelson.pdf",
    essentialCourse: "09 Interféromètre de Michelson",
    matching: "confirmée",
    pages: 26,
  },
  {
    fileName: "dipole-electrostatique.pdf",
    title: "Dipôle électrostatique",
    sourceFileName: "DIPOLE ELECROSTATIQUE.pdf",
    essentialCourse: "13 Dipôle électrostatique",
    matching: "confirmée",
    pages: 6,
  },
  {
    fileName: "ordre-conseille-cours-physique-chimie.pdf",
    title: "Ordre conseillé des cours — Physique-chimie MP",
    sourceFileName: "ORDE_COURS_PC.pdf",
    essentialCourse: null,
    matching: "sans correspondance",
    pages: 1,
  },
  {
    fileName: "referentiels-non-galileens-fiche.pdf",
    title: "Référentiels non galiléens — Fiche de cours",
    sourceFileName: "REF_NON_GALELIEN.pdf",
    essentialCourse:
      "01 Changements de référentiels ; 02 Dynamique en référentiel non galiléen",
    matching: "partielle",
    pages: 6,
  },
  {
    fileName: "interferences-n-ondes-reseaux.pdf",
    title: "Interférences de N ondes — Réseaux de diffraction",
    sourceFileName: "Resume_Ch10_Interferences_N_ondes_Reseaux.pdf",
    essentialCourse: "10 Interférences à N ondes",
    matching: "confirmée",
    pages: 9,
  },
  {
    fileName: "trous-dyoung.pdf",
    title: "Trous d'Young",
    sourceFileName: "Resume_Ch8_Trous_dYoung_MP.pdf",
    essentialCourse: "08 Trous d'Young",
    matching: "confirmée",
    pages: 19,
  },
  {
    fileName: "modele-scalaire-ondes-lumineuses.pdf",
    title: "Modèle scalaire des ondes lumineuses",
    sourceFileName: "RESUME_ONDE_LUMUNEUSE.pdf",
    essentialCourse: "06 Modèle scalaire des ondes lumineuses",
    matching: "confirmée",
    pages: 11,
  },
  {
    fileName: "champ-electrostatique.pdf",
    title: "Champ électrostatique",
    sourceFileName: "Resume_PC_CPGE_MP_Champ_electrostatique.pdf",
    essentialCourse: "11 Champ électrostatique",
    matching: "confirmée",
    pages: 13,
  },
  {
    fileName: "electronique-numerique.pdf",
    title: "Électronique numérique",
    sourceFileName: "RESUMER ELECTRONIQUE NUMERIQUE.pdf",
    essentialCourse: "05 Électronique numérique",
    matching: "confirmée",
    pages: 21,
  },
  {
    fileName: "referentiels-non-galileens-vitesses-accelerations.pdf",
    title: "Référentiels non galiléens — Vitesses et accélérations",
    sourceFileName: "shema pour references_non_galiliens.pdf",
    essentialCourse: "01 Changements de référentiels",
    matching: "partielle",
    pages: 18,
  },
  {
    fileName: "outils-mathematiques-physique-chimie.pdf",
    title: "Outils mathématiques pour les cours de physique",
    sourceFileName: "UTIL_MATHEMATIQUE_POUR_COURS_PC.pdf",
    essentialCourse: null,
    matching: "sans correspondance",
    pages: 11,
  },
];

export const physiqueResumes = physiqueResumeCatalog.map((entry) => ({
  ...entry,
  href: `/documents/physique/resumes/${entry.fileName}`,
}));
