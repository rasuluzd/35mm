import type { Metadata } from "next";
import { hasStudies } from "./projects";
import { siteDescription, type Locale } from "./language";

function configuredOrigin() {
  const value = process.env.NEXT_PUBLIC_SITE_URL;
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.origin : undefined;
  } catch { return undefined; }
}

export const siteUrl = configuredOrigin();
export const indexable = Boolean(siteUrl && process.env.SITE_INDEXABLE === "true" && !hasStudies);
// User-supplied interim address; deployments can override it in their environment.
const configuredContactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "film@35mm.no";
export const contactEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configuredContactEmail)
  ? configuredContactEmail : undefined;
// Optional direct line, shown on contact surfaces only when configured in the environment.
const configuredPhone = (process.env.NEXT_PUBLIC_CONTACT_PHONE || "").trim();
export const contactPhone = /^\+?[\d\s()-]{6,20}$/.test(configuredPhone) ? configuredPhone : undefined;
export const description = "Creative production for brands, agencies and artists. Campaigns and content, from a single release to an ongoing collaboration. A Syntax production company.";

export function pageMetadata(title: string, path: string, summary = siteDescription.nb, image = "/opengraph-image", locale: Locale = "nb"): Metadata {
  return {
    title: { absolute: `${title} — 35MM` }, description: summary,
    alternates: siteUrl ? { canonical: new URL(path, siteUrl).href } : undefined,
    openGraph: { title: `${title} — 35MM`, description: summary, locale: locale === "nb" ? "nb_NO" : "en_GB", type: "website", siteName: "35MM", ...(siteUrl ? { url: new URL(path, siteUrl).href } : {}), images: [{ url: image, width: 1200, height: 630, alt: `${title} — 35MM` }] },
    twitter: { card: "summary_large_image", title: `${title} — 35MM`, description: summary, images: [image] },
  };
}
