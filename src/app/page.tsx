import { MonolithPage } from "@/components/monolith/monolith-page";
import { siteDescription } from "@/lib/language";
import { getLanguage } from "@/lib/server-language";
import { pageMetadata } from "@/lib/site";
export async function generateMetadata() { const locale = await getLanguage(); return pageMetadata(locale === "nb" ? "Kreativ produksjon" : "Creative production", "/", siteDescription[locale], "/media/films/ilden.webp", locale); }
export default function Home() { return <MonolithPage />; }
