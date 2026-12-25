import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { MotionProvider } from "@/components/motion-provider";
import { LanguageProvider } from "@/components/language-provider";
import { getLanguage } from "@/lib/server-language";
import { siteDescription } from "@/lib/language";
import { indexable, siteUrl } from "@/lib/site";
import { JsonLd, siteGraph } from "@/lib/structured-data";
import "./globals.css";
import "@/components/directors-cut/inner-routes.css";

const instrument = localFont({ src: [{ path: "./fonts/instrument-sans.woff2", weight: "400", style: "normal" }, { path: "./fonts/instrument-sans-medium.woff2", weight: "500", style: "normal" }], variable: "--font-instrument", display: "swap" });
// Patched subset: the supplied file gave Ø/ø oversized advances (visible gaps in "Brødre"). The .woff2 files are the
// same fonts recompressed (identical outlines and metrics); social-image.tsx keeps reading the .woff, which next/og needs.
const display = localFont({ src: "./fonts/barlow-condensed-latin-600-fixed.woff2", weight: "600", variable: "--font-display", display: "swap" });
// Mona Sans, the few letters the credit at the foot of every page needs (klippet-tail.css). It loads when the foot does.
const credit = localFont({ src: "./fonts/credit-400.woff2", weight: "400", variable: "--font-credit", display: "swap", preload: false });

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLanguage();
  const title = locale === "nb" ? "Reklamefilm, VFX og 3D i Oslo" : "Commercials, VFX and 3D in Oslo";
  return {
  metadataBase: new URL(siteUrl),
  title: { default: `35MM — ${title}`, template: "%s — 35MM" }, description: siteDescription[locale],
  robots: { index: indexable, follow: indexable },
  applicationName: "35MM", category: locale === "nb" ? "Filmproduksjon" : "Film production",
  // Search Console / Bing Webmaster ownership, when the owner sets the codes in Vercel.
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION || undefined, other: process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : undefined },
  };
}
export const viewport: Viewport = { themeColor: "#101b1e", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const locale = await getLanguage();
  return <html lang={locale} className={`${instrument.variable} ${display.variable} ${credit.variable}`} data-scroll-behavior="smooth"><body><LanguageProvider initialLocale={locale}><MotionProvider><a href="#main" className="skip-link">{locale === "nb" ? "Hopp til innholdet" : "Skip to content"}</a>{children}</MotionProvider></LanguageProvider><JsonLd data={siteGraph(locale)} /></body></html>;
}

