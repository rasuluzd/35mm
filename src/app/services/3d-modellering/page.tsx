import { DirectorsSurface } from "@/components/directors-cut/page";
import { ModellingPage } from "@/components/directors-cut/cgi-page";
import { getLanguage } from "@/lib/server-language";
import { pageMetadata } from "@/lib/site";
import { JsonLd, servicePageData } from "@/lib/structured-data";

export async function generateMetadata() {
  const locale = await getLanguage();
  return pageMetadata(
    locale === "nb" ? "3D og CGI-animasjon" : "3D and CGI animation",
    "/services/3d-modellering",
    locale === "nb"
      ? "Produktfilm, bilder og effekter i 3D fra 35MM, der hver detalj er med på å selge."
      : "Product films, pictures and effects in 3D by 35MM, where every detail helps you sell.",
    undefined,
    locale,
  );
}

export default async function Modelling() {
  const locale = await getLanguage();
  const data = servicePageData({ slug: "3d-modellering", name: locale === "nb" ? "3D og CGI" : "3D and CGI", description: locale === "nb" ? "Produkter, logoer og miljøer i 3D." : "Products, logos and sets in 3D." }, locale);
  return <DirectorsSurface><ModellingPage /><JsonLd data={data} /></DirectorsSurface>;
}
