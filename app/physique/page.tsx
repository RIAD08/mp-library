import type { Metadata } from "next";
import { SubjectPage } from "@/components/SubjectPage";
import { physiqueCourses } from "@/data/physique-courses";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: `Cours de physique CPGE MP/MP* — ${physiqueCourses.length} cours PDF`,
  description: `${physiqueCourses.length} cours de physique pour la CPGE MP/MP* au Maroc : mécanique, électromagnétisme, optique, thermodynamique et physique quantique, en PDF.`,
  path: "/physique",
});

export default function PhysiquePage() {
  return <SubjectPage subject="physique" />;
}
