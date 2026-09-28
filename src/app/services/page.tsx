import { DirectorsSurface } from "@/components/directors-cut/page";
import { ServicesIndex } from "@/components/directors-cut/services-index";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
export async function generateMetadata() {
 const locale = await getLanguage();
 return pageMetadata(locale === "nb" ? "Tjenester" : "Services", "/services", locale === "nb" ? "Filmproduksjon, kampanjer, sosialt innhold og 3D fra 35MM." : "Film production, campaigns, social content and 3D by 35MM.", undefined, locale);
}
export default function Services() { return <DirectorsSurface><ServicesIndex /></DirectorsSurface>; }
