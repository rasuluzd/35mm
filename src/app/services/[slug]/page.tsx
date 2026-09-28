import { notFound } from "next/navigation";
import { DirectorsSurface } from "@/components/directors-cut/page";
import { ServicePage } from "@/components/directors-cut/services-pages";
import { services, serviceBySlug } from "@/lib/services";
import { getLanguage } from "@/lib/server-language";
import { pageMetadata } from "@/lib/site";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return services.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props) {
 const service = serviceBySlug((await params).slug); if (!service) notFound(); const locale = await getLanguage();
 return pageMetadata(service.title[locale], `/services/${service.slug}`, service.summary[locale], undefined, locale);
}
export default async function Service({ params }: Props) {
 const service = serviceBySlug((await params).slug); if (!service) notFound();
 return <DirectorsSurface><ServicePage service={service} /></DirectorsSurface>;
}
