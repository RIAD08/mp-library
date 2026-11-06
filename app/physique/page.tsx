import type { Metadata } from "next";
import { SubjectPage } from "@/components/SubjectPage";

export const metadata: Metadata = {
  title: "Physique",
  description:
    "27 cours de physique à consulter ou télécharger. Ils ne sont pas classés par concours.",
};

export default function PhysiquePage() {
  return <SubjectPage subject="physique" />;
}
