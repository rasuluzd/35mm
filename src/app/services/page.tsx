import { DirectorsSurface } from "@/components/directors-cut/page";
import { ServicesIndex } from "@/components/directors-cut/services-index";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
export async function generateMetadata() {
 const locale = await getLanguage();
 return pageMetadata(locale === "nb" ? "Tjenester" : "Services", "/services", locale === "nb" ? "Filmproduksjon, kampanjeinnhold, sosialt og 3D-modellering i Blender. Se hva 35MM kan hjelpe dere med." : "Film production, campaign content, social and 3D modelling in Blender. Explore how 35MM can help.", undefined, locale);
}
export default function Services() { return <DirectorsSurface><ServicesIndex /></DirectorsSurface>; }
