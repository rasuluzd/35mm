import { DirectorsSurface } from "@/components/directors-cut/page";
import { SiteFrame } from "@/components/directors-cut/site-content";
import { WorkIndex } from "@/components/work-index";
import { parseArchiveQuery, queryArchive, type ArchiveParams } from "@/lib/projects";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
import "../archive.css";
export async function generateMetadata() { const locale = await getLanguage(); return pageMetadata(locale === "nb" ? "Arbeid" : "Work", "/work", locale === "nb" ? "Filmer, kampanjeinnhold, kortformat og portretter fra 35MM. Se alle arbeidene i originalformat." : "Films, campaign content, short form and portraits from 35MM. Explore all work in its original format.", undefined, locale); }
export default async function Work({ searchParams }: { searchParams: Promise<ArchiveParams> }) {
 const [locale, params] = await Promise.all([getLanguage(), searchParams]); const t = (en: string, nb: string) => locale === "en" ? en : nb;
 return <DirectorsSurface><SiteFrame className="ds-archive"><header className="ds-page-opening ds-section"><h1>{t("The work.", "Arbeidene.")}</h1><p>{t("Campaigns, products, artists and short stories. Explore the films, or find the format you are looking for.", "Kampanjer, produkter, artister og korte fortellinger. Utforsk filmene, eller finn formatet dere ser etter.")}</p></header><WorkIndex result={queryArchive(parseArchiveQuery(params))} locale={locale} /></SiteFrame></DirectorsSurface>;
}
