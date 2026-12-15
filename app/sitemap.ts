import type { MetadataRoute } from "next";

import { chapterPath, chapterProfiles } from "@/data/chapter-profiles";
import { hasPublishedExercises } from "@/data/exercises";
import { hasPublishedPovResources } from "@/data/pov";
import { SITE_URL } from "@/lib/seo";

/**
 * Only public, indexable pages are listed here.
 * `/feedback` is intentionally excluded: it is a utility page served with
 * `noindex, follow` (see `app/feedback/page.tsx`).
 * `/exercices` is excluded while no real exercise is published: the page is
 * served with `noindex, follow` until the first exercise exists.
 * `/pov` follows the same rule: it is excluded until the first real POV
 * resource is published (see `data/pov.ts`).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/maths` },
    { url: `${SITE_URL}/physique` },
    ...(hasPublishedExercises ? [{ url: `${SITE_URL}/exercices` }] : []),
    ...(hasPublishedPovResources ? [{ url: `${SITE_URL}/pov` }] : []),
    { url: `${SITE_URL}/ccp-enonces-corriges` },
    { url: `${SITE_URL}/ccp-physique-pc` },
    { url: `${SITE_URL}/cartographie` },
    { url: `${SITE_URL}/sources` },
    ...chapterProfiles.map((profile) => ({
      url: `${SITE_URL}${chapterPath(profile)}`,
    })),
  ];
}
