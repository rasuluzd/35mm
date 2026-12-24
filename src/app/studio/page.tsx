import { DirectorsSurface } from "@/components/directors-cut/page";
import { StudioPage } from "@/components/directors-cut/studio-page";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
export async function generateMetadata() {
 const locale = await getLanguage();
 return pageMetadata("Studio", "/studio", locale === "nb" ? "Et film- og VFX-studio i Oslo. Reklamefilm, innhold til sosiale medier og 3D for bedrifter i alle bransjer." : "A film and VFX studio in Oslo. Commercials, social content and 3D for businesses in every industry.", undefined, locale);
}
export default function Studio() {
  return <DirectorsSurface><StudioPage /></DirectorsSurface>;
}
