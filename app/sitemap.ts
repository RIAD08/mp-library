import type { MetadataRoute } from "next";

import { hasPublishedExercises } from "@/data/exercises";
import { SITE_URL } from "@/lib/seo";

/**
 * Only public, indexable pages are listed here.
 * `/feedback` is intentionally excluded: it is a utility page served with
 * `noindex, follow` (see `app/feedback/page.tsx`).
 * `/exercices` is excluded while no real exercise is published: the page is
 * served with `noindex, follow` until the first exercise exists.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/maths` },
    { url: `${SITE_URL}/physique` },
    ...(hasPublishedExercises ? [{ url: `${SITE_URL}/exercices` }] : []),
    { url: `${SITE_URL}/pov` },
  ];
}
