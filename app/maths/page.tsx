import type { Metadata } from "next";
import { SubjectPage } from "@/components/SubjectPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Cours de maths MP/MP* en PDF — cours essentiels, résumés, Analyse & Algèbre",
  description:
    "Cours essentiels et résumés de mathématiques MP/MP* en PDF : analyse (intégrales, séries entières, équations différentielles) et algèbre (réduction des endomorphismes, espaces préhilbertiens, géométrie). Annales CCP : voir CCP énoncés et corrigés.",
  path: "/maths",
});

export default function MathsPage() {
  return <SubjectPage subject="maths" />;
}
