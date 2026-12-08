import type { Metadata } from "next";

import { physiqueCourses } from "../data/physique-courses.ts";

export const SITE_URL = "https://mp-library-omega.vercel.app";
export const SITE_NAME = "CPGE MP Library";
export const SITE_DESCRIPTION = `Bibliothèque gratuite pour les étudiants marocains en CPGE MP/MP* : ${physiqueCourses.length} cours de physique, cours essentiels et fiches de mathématiques, exercices et annales CCP MP (2000–2026) en PDF, sans inscription.`;

export const OG_IMAGE_PATH = "/og-cover.png";
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT =
  "CPGE MP Library — cours et fiches de révision pour la CPGE MP/MP* au Maroc";

type PageSeo = {
  title: string;
  description: string;
  /** Path relative to the production domain, e.g. "/maths". */
  path: string;
  /** Set to false only for utility pages that should not appear in search. */
  index?: boolean;
  /** Use the title exactly as provided instead of appending the site template. */
  absoluteTitle?: boolean;
};

export function pageMetadata({
  title,
  description,
  path,
  index = true,
  absoluteTitle = false,
}: PageSeo): Metadata {
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: {
      canonical: path,
    },
    robots: {
      index,
      follow: true,
    },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: SITE_NAME,
      url: path,
      title,
      description,
      images: [
        {
          url: OG_IMAGE_PATH,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          alt: OG_IMAGE_ALT,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE_PATH],
    },
  };
}
