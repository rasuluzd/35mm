import type { MetadataRoute } from "next";
import { services } from "@/lib/services";
import { projects } from "@/lib/projects";
import { indexable, siteUrl } from "@/lib/site";
import { workPath } from "@/lib/work-paths";

const priorities: Record<string, number> = { "/": 1, "/services": 0.9, "/work": 0.9, "/contact": 0.9, "/privacy": 0.3 };
export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable) return [];
  const pages = ["/", "/services", ...services.map(service => `/services/${service.slug}`), "/services/3d-modellering", "/work", "/studio", "/contact", "/privacy"]
    .map(path => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority: priorities[path] ?? 0.8 }));
  const work = projects.filter(project => project.archiveStatus === "published")
    .map(project => ({ url: `${siteUrl}${workPath(project.slug)}`, changeFrequency: "yearly" as const, priority: 0.7, images: [`${siteUrl}${project.socialImage}`] }));
  return [...pages, ...work];
}
