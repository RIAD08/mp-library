import { physiqueCourses } from "@/data/physique-courses";

export const fictionLabel = "Exemple fictif";
export const courseLabel = "Cours";

export const contests = ["CNC", "CCINP", "CCP"] as const;

export type Contest = (typeof contests)[number];
export type SubjectId = "maths" | "physique";

export type LibraryDocument = {
  id: string;
  title: string;
  contest: Contest | null;
  href?: string;
  fileName?: string;
};

export type LibraryChapter = {
  id: string;
  subject: SubjectId;
  title: string;
  description: string;
  fictional: boolean;
  documents: LibraryDocument[];
};

const fictionalDescription =
  "Carte fictive pour la maquette. Elle ne décrit aucun chapitre de cours.";

const fictionalChapters: LibraryChapter[] = [
  {
    id: "maths-exemple-1",
    subject: "maths",
    title: "Chapitre d'exemple 1",
    description: fictionalDescription,
    fictional: true,
    documents: [
      { id: "maths-1-a", title: "Document d'exemple A", contest: "CNC" },
      { id: "maths-1-b", title: "Document d'exemple B", contest: "CCINP" },
    ],
  },
  {
    id: "maths-exemple-2",
    subject: "maths",
    title: "Chapitre d'exemple 2",
    description: fictionalDescription,
    fictional: true,
    documents: [
      { id: "maths-2-a", title: "Document d'exemple C", contest: "CCP" },
    ],
  },
  {
    id: "maths-exemple-3",
    subject: "maths",
    title: "Chapitre d'exemple 3",
    description: fictionalDescription,
    fictional: true,
    documents: [
      { id: "maths-3-a", title: "Document d'exemple D", contest: "CNC" },
      { id: "maths-3-b", title: "Document d'exemple E", contest: "CCINP" },
      { id: "maths-3-c", title: "Document d'exemple F", contest: "CCP" },
    ],
  },
];

const physiqueChapters: LibraryChapter[] = physiqueCourses.map((course) => ({
  id: course.fileName.replace(/\.pdf$/, ""),
  subject: "physique",
  title: course.title,
  description: `Fichier d'origine : ${course.fileName}. Ce cours n'est pas classé CNC, CCINP ou CCP.`,
  fictional: false,
  documents: [
    {
      id: course.fileName,
      title: course.title,
      contest: null,
      href: course.href,
      fileName: course.fileName,
    },
  ],
}));

export const chapters: LibraryChapter[] = [
  ...fictionalChapters,
  ...physiqueChapters,
];

export function getChaptersBySubject(subject: SubjectId) {
  return chapters.filter((chapter) => chapter.subject === subject);
}
