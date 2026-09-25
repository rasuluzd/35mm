import { preload } from "react-dom";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { StudioContent } from "@/components/directors-cut/site-content";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
export async function generateMetadata() {
 const locale = await getLanguage();
 return pageMetadata("Studio", "/studio", locale === "nb" ? "35MM samler idéutvikling, produksjon og etterarbeid for merkevarer, byråer og artister. Et produksjonsselskap fra Syntax." : "35MM brings creative development, production and post together for brands, agencies and artists. A Syntax production company.", undefined, locale);
}
export default function Studio() {
  // The opening statement is the site's only Unbounded text (see dybde-system.css), so only this route preloads it.
  preload("/fonts/unbounded-350-latin.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return <DirectorsSurface><StudioContent /></DirectorsSurface>;
}
