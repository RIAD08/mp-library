export const fictionLabel = "Exemple fictif";

export const contests = ["CNC", "CCINP", "CCP"] as const;

export type Contest = (typeof contests)[number];
export type SubjectId = "maths" | "physique";

export type PlaceholderDocument = {
  id: string;
  title: string;
  contest: Contest;
};

export type PlaceholderChapter = {
  id: string;
  subject: SubjectId;
  title: string;
  description: string;
  documents: PlaceholderDocument[];
};

const chapterDescription =
  "Carte fictive pour la maquette. Elle ne décrit aucun chapitre de cours.";

export const chapters: PlaceholderChapter[] = [
  {
    id: "maths-exemple-1",
    subject: "maths",
    title: "Chapitre d'exemple 1",
    description: chapterDescription,
    documents: [
      { id: "maths-1-a", title: "Document d'exemple A", contest: "CNC" },
      { id: "maths-1-b", title: "Document d'exemple B", contest: "CCINP" },
    ],
  },
  {
    id: "maths-exemple-2",
    subject: "maths",
    title: "Chapitre d'exemple 2",
    description: chapterDescription,
    documents: [
      { id: "maths-2-a", title: "Document d'exemple C", contest: "CCP" },
    ],
  },
  {
    id: "maths-exemple-3",
    subject: "maths",
    title: "Chapitre d'exemple 3",
    description: chapterDescription,
    documents: [
      { id: "maths-3-a", title: "Document d'exemple D", contest: "CNC" },
      { id: "maths-3-b", title: "Document d'exemple E", contest: "CCINP" },
      { id: "maths-3-c", title: "Document d'exemple F", contest: "CCP" },
    ],
  },
  {
    id: "physique-exemple-1",
    subject: "physique",
    title: "Chapitre d'exemple 1",
    description: chapterDescription,
    documents: [
      { id: "physique-1-a", title: "Document d'exemple A", contest: "CNC" },
      { id: "physique-1-b", title: "Document d'exemple B", contest: "CCP" },
    ],
  },
  {
    id: "physique-exemple-2",
    subject: "physique",
    title: "Chapitre d'exemple 2",
    description: chapterDescription,
    documents: [
      { id: "physique-2-a", title: "Document d'exemple C", contest: "CCINP" },
    ],
  },
  {
    id: "physique-exemple-3",
    subject: "physique",
    title: "Chapitre d'exemple 3",
    description: chapterDescription,
    documents: [
      { id: "physique-3-a", title: "Document d'exemple D", contest: "CNC" },
      { id: "physique-3-b", title: "Document d'exemple E", contest: "CCINP" },
      { id: "physique-3-c", title: "Document d'exemple F", contest: "CCP" },
    ],
  },
];

export function getChaptersBySubject(subject: SubjectId) {
  return chapters.filter((chapter) => chapter.subject === subject);
}
