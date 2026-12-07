import type { MetadataRoute } from "next";
// import { GUIDES } from "@/content/guides";
import { SOLUTIONS, SOLUTIONS_UPDATED_AT } from "@/content/solutions";
import { absoluteUrl } from "@/lib/site";

type Entry = MetadataRoute.Sitemap[number];

const PAGES_UPDATED_AT = "2026-12-07";

const STATIC_PAGES: { path: string; changeFrequency: Entry["changeFrequency"]; priority: number }[] = [
  { path: "/", changeFrequency: "weekly", priority: 1 },
  { path: "/get-started", changeFrequency: "monthly", priority: 0.9 },
  { path: "/showcase", changeFrequency: "weekly", priority: 0.85 },
  // { path: "/compare", changeFrequency: "monthly", priority: 0.8 },
  // { path: "/guides", changeFrequency: "weekly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.7 },
  { path: "/privacy", changeFrequency: "monthly", priority: 0.5 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = STATIC_PAGES.map(({ path, changeFrequency, priority }) => ({
    url: absoluteUrl(path),
    lastModified: new Date(PAGES_UPDATED_AT),
    changeFrequency,
    priority,
  }));
  const solutions: MetadataRoute.Sitemap = SOLUTIONS.map((solution) => ({
    url: absoluteUrl(`/${solution.slug}`),
    lastModified: new Date(SOLUTIONS_UPDATED_AT),
    changeFrequency: "monthly",
    priority: 0.8,
  }));
  // const guides: MetadataRoute.Sitemap = GUIDES.map((guide) => ({
  //   url: absoluteUrl(`/guides/${guide.slug}`),
  //   lastModified: new Date(guide.updatedAt),
  //   changeFrequency: "monthly",
  //   priority: 0.75,
  // }));
  return [...pages, ...solutions];
}
