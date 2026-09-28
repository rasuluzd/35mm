import { DirectorsSurface } from "@/components/directors-cut/page";
import { KryssfeltExperience } from "@/components/directors-cut/kryssfelt-home";
import { siteDescription } from "@/lib/language";
import { getLanguage } from "@/lib/server-language";
import { pageMetadata } from "@/lib/site";
export async function generateMetadata() { const locale = await getLanguage(); return pageMetadata(locale === "nb" ? "Film- og VFX-studio" : "Film and VFX studio", "/", siteDescription[locale], undefined, locale); }
export default function Home() {
  return <DirectorsSurface><KryssfeltExperience /></DirectorsSurface>;
}
