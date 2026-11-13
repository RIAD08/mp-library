import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

/**
 * Only public, indexable pages are listed here.
 * `/feedback` is intentionally excluded: it is a utility page served with
 * `noindex, follow` (see `app/feedback/page.tsx`).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/maths` },
    { url: `${SITE_URL}/physique` },
    { url: `${SITE_URL}/exercices` },
    { url: `${SITE_URL}/pov` },
  ];
}
