import type { MetadataRoute } from "next";

const siteUrl = "https://mp-library-riad08.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl },
    { url: `${siteUrl}/maths` },
    { url: `${siteUrl}/physique` },
    { url: `${siteUrl}/pov` },
    { url: `${siteUrl}/feedback` },
  ];
}
