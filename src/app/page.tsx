import { MonolithPage } from "@/components/monolith/monolith-page";
import { DirectorsPage } from "@/components/directors-cut/page";
import { siteDescription } from "@/lib/language";
import { getLanguage } from "@/lib/server-language";
import { pageMetadata } from "@/lib/site";
export async function generateMetadata() { const locale = await getLanguage(); return pageMetadata(locale === "nb" ? "Kreativ produksjon" : "Creative production", "/", siteDescription[locale], "/media/films/ilden.webp", locale); }
export default async function Home({ searchParams }: { searchParams: Promise<{ header?: string; hero?: string }> }) {
  const { header, hero } = await searchParams;
  if (header || hero) return <MonolithPage header={header === "titles" || header === "cut" ? header : "cinemascope"} />;
  return <DirectorsPage concept="dybde" />;
}
