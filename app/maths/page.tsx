import type { Metadata } from "next";
import { SubjectPage } from "@/components/SubjectPage";

export const metadata: Metadata = {
  title: "Mathématiques",
  description:
    "Bibliothèque de mathématiques pour CPGE MP / MP*. Résumés réels d'analyse et d'algèbre au format PDF.",
  alternates: {
    canonical: "/maths",
  },
};

export default function MathsPage() {
  return <SubjectPage subject="maths" />;
}
