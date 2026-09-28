import { notFound } from "next/navigation";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { ServicePage } from "@/components/directors-cut/services-pages";
import { services, serviceBySlug } from "@/lib/services";
import { getLanguage } from "@/lib/server-language";
import { pageMetadata } from "@/lib/site";
import { JsonLd, servicePageData } from "@/lib/structured-data";
type Props = { params: Promise<{ slug: string }> };
// Page titles as people search for them; the page itself keeps its short heading.
const searchTitles: Record<string, { nb: string; en: string }> = {
 film: { nb: "Reklamefilm og filmproduksjon i Oslo", en: "Commercials and film production in Oslo" },
 kampanje: { nb: "Kampanjefilm og produktfilm", en: "Campaign and product films" },
 sosialt: { nb: "Video til sosiale medier", en: "Video for social media" },
};
export function generateStaticParams() { return services.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props) {
 const service = serviceBySlug((await params).slug); if (!service) notFound(); const locale = await getLanguage();
 return pageMetadata(searchTitles[service.slug]?.[locale] || service.title[locale], `/services/${service.slug}`, service.summary[locale], undefined, locale);
}
export default async function Service({ params }: Props) {
 const service = serviceBySlug((await params).slug); if (!service) notFound(); const locale = await getLanguage();
 const data = servicePageData({ slug: service.slug, name: service.title[locale], description: service.summary[locale] }, locale);
 return <DirectorsSurface><ServicePage service={service} /><JsonLd data={data} /></DirectorsSurface>;
}
