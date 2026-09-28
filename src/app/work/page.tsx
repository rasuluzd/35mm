import { DirectorsSurface } from "@/components/directors-cut/page";
import { SiteFrame } from "@/components/directors-cut/site-content";
import { WorkIndex } from "@/components/work-index";
import { parseArchiveQuery, queryArchive, type ArchiveParams, type Project } from "@/lib/projects";
import { categoryLabel } from "@/lib/language";
import { originalFilms } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";

// Search reads the same words the page shows: both languages' category names and each film's caption.
function searchText(project: Project) {
  const film = originalFilms.find((entry) => entry.id === project.slug);
  return [displayFilmTitle(project.slug, project.title), categoryLabel(project.category, "nb"), categoryLabel(project.category, "en"), film?.category, film?.categoryNb].filter(Boolean).join(" ");
}

export async function generateMetadata() { const locale = await getLanguage(); return pageMetadata(locale === "nb" ? "Arbeid" : "Work", "/work", locale === "nb" ? "Reklamefilm, musikkvideoer, kortfilmer og portretter fra 35MM." : "Commercials, music videos, short films and portraits by 35MM.", undefined, locale); }
export default async function Work({ searchParams }: { searchParams: Promise<ArchiveParams> }) {
 const [locale, params] = await Promise.all([getLanguage(), searchParams]); const t = (en: string, nb: string) => locale === "en" ? en : nb;
 const result = queryArchive(parseArchiveQuery(params), undefined, searchText);
 const { query, total, totalPublished } = result;
 // A filtered link says at once that it is a selection from a larger archive.
 const filtered = Boolean(query.q || query.category || query.year || query.director || query.format || query.client);
 return <DirectorsSurface><SiteFrame className="wk-page"><header className="wk-head">
  <h1>{t("Work", "Arbeid")}</h1>
  <div className="wk-intro"><p className="wk-count">{filtered ? <><span>{total}</span> {t("of", "av")} {totalPublished}</> : <span>{totalPublished}</span>} {t("films", "filmer")}</p></div>
 </header><WorkIndex result={result} locale={locale} /></SiteFrame></DirectorsSurface>;
}
