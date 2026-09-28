import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { MotionProvider } from "@/components/motion-provider";
import { LanguageProvider } from "@/components/language-provider";
import { getLanguage } from "@/lib/server-language";
import { siteDescription } from "@/lib/language";
import { company, indexable, siteUrl } from "@/lib/site";
import "./globals.css";
import "@/components/directors-cut/inner-routes.css";

const instrument = localFont({ src: [{ path: "./fonts/instrument-sans.woff2", weight: "400", style: "normal" }, { path: "./fonts/instrument-sans-medium.woff2", weight: "500", style: "normal" }], variable: "--font-instrument", display: "swap" });
// Patched subset: the supplied file gave Ø/ø oversized advances (visible gaps in "Brødre"). The .woff2 files are the
// same fonts recompressed (identical outlines and metrics); social-image.tsx keeps reading the .woff, which next/og needs.
const display = localFont({ src: "./fonts/barlow-condensed-latin-600-fixed.woff2", weight: "600", variable: "--font-display", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLanguage();
  const title = locale === "nb" ? "Film- og VFX-studio" : "Film and VFX studio";
  return {
  metadataBase: new URL(siteUrl || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")),
  title: { default: `35MM — ${title}`, template: "%s — 35MM" }, description: siteDescription[locale],
  robots: { index: indexable, follow: indexable },
  applicationName: "35MM", category: title,
  icons: { icon: "/icon.svg" },
  };
}
export const viewport: Viewport = { themeColor: "#101b1e", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLanguage(); const description = siteDescription[locale];
  const organization = { "@context": "https://schema.org", "@type": "Organization", name: "35MM", legalName: company.name, description, address: { "@type": "PostalAddress", streetAddress: company.street, postalCode: company.postalCode, addressLocality: company.city, addressCountry: "NO" }, ...(siteUrl ? { url: siteUrl, logo: `${siteUrl}/brand/35mm.svg` } : {}), parentOrganization: { "@type": "Organization", name: "Syntax" } };
  return <html lang={locale} className={`${instrument.variable} ${display.variable}`} data-scroll-behavior="smooth"><body><LanguageProvider initialLocale={locale}><MotionProvider><a href="#main" className="skip-link">{locale === "nb" ? "Hopp til innholdet" : "Skip to content"}</a>{children}</MotionProvider></LanguageProvider><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization).replace(/</g, "\\u003c") }} /></body></html>;
}

