import { DirectorsSurface } from "@/components/directors-cut/page";
import { ModellingPage } from "@/components/directors-cut/services-pages";
import { getLanguage } from "@/lib/server-language";
import { pageMetadata } from "@/lib/site";

export async function generateMetadata() {
  const locale = await getLanguage();
  return pageMetadata(
    locale === "nb" ? "3D og CGI" : "3D and CGI",
    "/services/3d-modellering",
    locale === "nb"
      ? "3D og CGI fra 35mm: modellering i Blender, materialer, lys, animasjon og kompositt i opptak."
      : "3D and CGI by 35mm: modelling in Blender, materials, light, animation and compositing into footage.",
    undefined,
    locale,
  );
}

export default function Modelling() {
  return <DirectorsSurface><ModellingPage /></DirectorsSurface>;
}
