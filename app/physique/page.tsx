import type { Metadata } from "next";
import { SubjectPage } from "@/components/SubjectPage";

export const metadata: Metadata = {
  title: "Physique",
  description:
    "27 cours complets de physique pour les étudiants en CPGE MP. Documents originaux à consulter ou télécharger au format PDF.",
  alternates: {
    canonical: "/physique",
  },
};

export default function PhysiquePage() {
  return <SubjectPage subject="physique" />;
}
