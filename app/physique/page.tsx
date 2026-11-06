import type { Metadata } from "next";
import { SubjectPage } from "@/components/SubjectPage";

export const metadata: Metadata = {
  title: "Physique",
  description:
    "Chapitres et documents d'exemple en physique. Contenu fictif pour la maquette MP Library.",
};

export default function PhysiquePage() {
  return <SubjectPage subject="physique" />;
}
