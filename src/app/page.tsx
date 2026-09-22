import { MonolithPage } from "@/components/monolith/monolith-page";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { KryssfeltExperience } from "@/components/directors-cut/kryssfelt-home";
import { siteDescription } from "@/lib/language";
import { getLanguage } from "@/lib/server-language";
import { pageMetadata } from "@/lib/site";
export async function generateMetadata() { const locale = await getLanguage(); return pageMetadata(locale === "nb" ? "Kreativ produksjon" : "Creative production", "/", siteDescription[locale], undefined, locale); }
export default async function Home({ searchParams }: { searchParams: Promise<{ header?: string; hero?: string }> }) {
  const { header, hero } = await searchParams;
  if (header || hero) return <MonolithPage header={header === "titles" || header === "cut" ? header : "cinemascope"} />;
  return <DirectorsSurface><KryssfeltExperience /></DirectorsSurface>;
}
