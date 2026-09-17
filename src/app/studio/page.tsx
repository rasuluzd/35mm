import { DirectorsSurface } from "@/components/directors-cut/page";
import { StudioContent } from "@/components/directors-cut/site-content";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
export async function generateMetadata() {
 const locale = await getLanguage();
 return pageMetadata("Studio", "/studio", locale === "nb" ? "35MM samler idéutvikling, produksjon og etterarbeid for merkevarer, byråer og artister. Et produksjonsselskap fra Syntax." : "35MM brings creative development, production and post together for brands, agencies and artists. A Syntax production company.", undefined, locale);
}
export default function Studio() { return <DirectorsSurface><StudioContent /></DirectorsSurface>; }
