import type { Metadata } from "next";
import { siteDescription, type Locale } from "./language";

function configuredOrigin() {
  const value = process.env.NEXT_PUBLIC_SITE_URL;
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.origin : undefined;
  } catch { return undefined; }
}

// The live address; NEXT_PUBLIC_SITE_URL overrides it. Canonical links, the sitemap and structured data all point here.
export const productionOrigin = "https://www.trettifem.no";
export const siteUrl = configuredOrigin() || productionOrigin;
// Open to search engines and AI crawlers unless SITE_INDEXABLE=false. Other hosts (previews, *.vercel.app) get a
// noindex header from next.config.ts, so only the live address is indexed.
export const indexable = process.env.SITE_INDEXABLE !== "false";
// The studio's own mailbox; deployments can override it in their environment. 35mm.no is another company's
// domain and takes no mail, so an old value pointing there falls back to the studio's address.
const configuredContactEmail = (process.env.NEXT_PUBLIC_CONTACT_EMAIL || "").trim();
export const contactEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configuredContactEmail) && !/@35mm\.no$/i.test(configuredContactEmail)
  ? configuredContactEmail : "post@trettifem.no";
// The direct line, shown wherever the site asks for contact. Dialled with the Norwegian code unless it has one.
const configuredPhone = (process.env.NEXT_PUBLIC_CONTACT_PHONE || "").trim();
export const contactPhone = /^\+?[\d\s()-]{6,20}$/.test(configuredPhone) ? configuredPhone : "944 43 355";
export const contactPhoneHref = `tel:${contactPhone.startsWith("+") ? "" : "+47"}${contactPhone.replace(/[^\d+]/g, "")}`;

// The company behind 35MM, as registered in Brønnøysund. Name, org. number and address must be on every page
// (ehandelsloven § 8, foretaksregisterloven § 10-2); "MVA" follows the number because the company is VAT-registered.
export const company = { name: "Syntax Studio AS", orgNumber: "837 577 632 MVA", street: "Heimdalsgata 34B", postalCode: "0561", city: "Oslo", postal: "0561 Oslo" };

// Enquiries post to the studio's Formspree form; deployments can point elsewhere with the form ID ("xyzabcde") or
// its full endpoint. Without a valid one the form falls back to opening the visitor's email app.
const configuredForm = (process.env.NEXT_PUBLIC_FORMSPREE_FORM || "").trim() || "xljdovwq";
export const formEndpoint = /^[a-z0-9]{6,12}$/i.test(configuredForm) ? `https://formspree.io/f/${configuredForm}`
  : /^https:\/\/formspree\.io\/f\/[a-z0-9]{6,12}$/i.test(configuredForm) ? configuredForm : undefined;

// The studio's Cal.com booking page; deployments can point elsewhere (cal.com or cal.eu). The page's own address is
// the link without JavaScript; with it, the booker opens over the page from the matching app origin.
function calBooking() {
  try {
    const url = new URL((process.env.NEXT_PUBLIC_CAL_URL || "").trim() || "https://cal.com/syntaxstudio/35mm");
    const region = url.hostname.replace(/^(www|app)\./, "");
    const link = url.pathname.replace(/^\/+|\/+$/g, "");
    if (url.protocol !== "https:" || !["cal.com", "cal.eu"].includes(region) || !link) return undefined;
    return { href: `https://${region}/${link}`, link, origin: `https://app.${region}`, region: region === "cal.eu" ? "eu" as const : "us" as const };
  } catch { return undefined; }
}
export const booking = calBooking();

export function pageMetadata(title: string, path: string, summary = siteDescription.nb, image = "/opengraph-image", locale: Locale = "nb"): Metadata {
  return {
    title: { absolute: `${title} — 35MM` }, description: summary,
    alternates: { canonical: new URL(path, siteUrl).href },
    openGraph: { title: `${title} — 35MM`, description: summary, locale: locale === "nb" ? "nb_NO" : "en_GB", type: "website", siteName: "35MM", url: new URL(path, siteUrl).href, images: [{ url: image, width: 1200, height: 630, alt: `${title} — 35MM` }] },
    twitter: { card: "summary_large_image", title: `${title} — 35MM`, description: summary, images: [image] },
  };
}
