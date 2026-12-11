import { SITE_URL } from "@/lib/seo";

type ChapterJsonLdProps = {
  title: string;
  description: string;
  path: string;
  subjectLabel: string;
  essentialTitle: string;
  essentialHref: string;
};

/**
 * Données structurées factuelles d'une page de chapitre : ressource
 * pédagogique (cours essentiel PDF du catalogue), sans aucune note,
 * avis ou qualification inventée. L'URL du PDF est rendue absolue
 * (les catalogues mélangent chemins internes et URLs de version).
 */
export function ChapterJsonLd({
  title,
  description,
  path,
  subjectLabel,
  essentialTitle,
  essentialHref,
}: ChapterJsonLdProps) {
  const encodingUrl = essentialHref.startsWith("http")
    ? essentialHref
    : new URL(essentialHref, SITE_URL).toString();
  const data = {
    "@context": "https://schema.org",
    "@type": "LearningResource",
    "@id": `${new URL(path, SITE_URL).toString()}#chapitre`,
    name: title,
    headline: title,
    description,
    url: new URL(path, SITE_URL).toString(),
    inLanguage: "fr-FR",
    learningResourceType: `Cours ${subjectLabel} MP/MP* (PDF)`,
    educationalLevel: "CPGE MP/MP*",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    about: { "@type": "Thing", name: title },
    encoding: {
      "@type": "MediaObject",
      name: essentialTitle,
      contentUrl: encodingUrl,
      encodingFormat: "application/pdf",
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
