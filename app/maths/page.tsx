import type { Metadata } from "next";
import { SubjectPage } from "@/components/SubjectPage";

export const metadata: Metadata = {
  title: "Maths",
  description:
    "Chapitres et documents d'exemple en mathématiques. Contenu fictif pour la maquette MP Library.",
};

export default function MathsPage() {
  return <SubjectPage subject="maths" />;
}
