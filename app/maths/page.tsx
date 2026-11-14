import type { Metadata } from "next";
import { SubjectPage } from "@/components/SubjectPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Cours de maths CPGE MP/MP* — Analyse & Algèbre",
  description:
    "Résumés maths MP/MP* : analyse (intégrales, séries entières et de fonctions, équations différentielles) et algèbre (réduction, espaces préhilbertiens, géométrie).",
  path: "/maths",
});

export default function MathsPage() {
  return <SubjectPage subject="maths" />;
}
