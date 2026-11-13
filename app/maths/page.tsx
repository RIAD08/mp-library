import type { Metadata } from "next";
import { SubjectPage } from "@/components/SubjectPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Cours de maths CPGE MP/MP* — Analyse & Algèbre",
  description:
    "Fiches de maths CPGE MP/MP* au Maroc : résumés PDF d'analyse (intégrales à paramètre) et d'algèbre (réduction, espaces préhilbertiens, géométrie).",
  path: "/maths",
});

export default function MathsPage() {
  return <SubjectPage subject="maths" />;
}
