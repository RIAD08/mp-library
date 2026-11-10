import type { Metadata } from "next";
import { SubjectPage } from "@/components/SubjectPage";

export const metadata: Metadata = {
  title: "Mathématiques",
  description:
    "Bibliothèque de mathématiques pour CPGE MP / MP*. Maquette du programme officiel d'analyse, d'algèbre et de probabilités.",
  alternates: {
    canonical: "/maths",
  },
};

export default function MathsPage() {
  return <SubjectPage subject="maths" />;
}
