import type { MetadataRoute } from "next";
import { services } from "@/lib/services";
import { projects } from "@/lib/projects";
import { indexable, siteUrl } from "@/lib/site";
export default function sitemap(): MetadataRoute.Sitemap {
  if (!indexable || !siteUrl) return [];
  return ["/", "/work", "/services", ...services.map(service => `/services/${service.slug}`), "/services/3d-modellering", "/studio", "/contact", ...projects.filter((project) => !project.study && project.archiveStatus === "published").map((project) => `/work/${project.slug}`)].map((path) => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly", priority: path === "/" ? 1 : 0.8 }));
}

