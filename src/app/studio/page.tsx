import { DirectorsSurface } from "@/components/directors-cut/page";
import { StudioPage } from "@/components/directors-cut/studio-page";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
import { peopleList } from "@/lib/studio";
export async function generateMetadata() {
 const locale = await getLanguage();
 return pageMetadata("Studio", "/studio", locale === "nb" ? `Folka bak 35MM: ${peopleList("og")}. Film- og VFX-studio.` : `The people behind 35MM: ${peopleList("and")}. Film and VFX studio.`, undefined, locale);
}
export default function Studio() {
  return <DirectorsSurface><StudioPage /></DirectorsSurface>;
}
