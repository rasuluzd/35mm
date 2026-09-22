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
 const result = queryArchive(parseArchiveQuery(params));
 return <DirectorsSurface><SiteFrame className="wk-page"><header className="wk-head"><div className="wk-title"><h1>{t("Work", "Arbeid")}</h1><p className="wk-count">{result.totalPublished} {t("films", "filmer")}</p></div><p>{t("Campaigns, music videos, short films and portraits. Every film in its original format.", "Kampanjer, musikkvideoer, kortfilmer og portretter. Hver film i sitt originale format.")}</p></header><WorkIndex result={result} locale={locale} /></SiteFrame></DirectorsSurface>;
}
