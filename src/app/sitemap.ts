import type { MetadataRoute } from "next";
import { projects } from "@/lib/projects";
import { indexable, siteUrl } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable || !siteUrl) return [];
  return ["/", "/work", "/capabilities", "/studio", "/contact", ...projects.filter((project) => !project.study && project.archiveStatus === "published").map((project) => `/work/${project.slug}`)].map((path) => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly", priority: path === "/" ? 1 : 0.8 }));
}

