import Link from "next/link";
import { Footer } from "@/components/footer";
import { WorkIndex } from "@/components/work-index";
import { ProjectLink } from "@/components/project-link";
import { Arrow } from "@/components/icons";
import { getFeaturedProjects, hasStudies, parseArchiveQuery, queryArchive, type ArchiveParams } from "@/lib/projects";
import { pageMetadata } from "@/lib/site";
import { getLanguage } from "@/lib/server-language";
import { siteDescription } from "@/lib/language";
import "../archive.css";

export async function generateMetadata() { const locale = await getLanguage(); return pageMetadata(locale === "nb" ? "Prosjekter" : "Work", "/work", siteDescription[locale], undefined, locale); }
export default async function Work({ searchParams }: { searchParams: Promise<ArchiveParams> }) {
  const [locale, params] = await Promise.all([getLanguage(), searchParams]);
  const t = (en: string, nb: string) => locale === "en" ? en : nb;
  const result = queryArchive(parseArchiveQuery(params));
  const curated = getFeaturedProjects(2);
  const browsing = Boolean(result.query.q || result.query.category || result.query.year || result.query.director || result.query.format || result.query.client || result.query.page > 1 || result.query.view === "index");
  return <><main id="main" className="work-world">
    <header className="work-world-intro"><h1>{t("Work", "Prosjekter")}</h1><div><Link href="#archive">{t("All work", "Alle prosjekter")}<Arrow /></Link></div></header>
    {!browsing && curated.length > 0 && <section className="archive-curation" aria-label={t("Selected work", "Utvalgte prosjekter")}><div className="archive-curation-grid">{curated.map((project, index) => <ProjectLink project={project} key={project.slug} locale={locale} featured index={index} />)}</div></section>}
    {hasStudies && <p className="work-study-disclosure">{t("Current selection: licensed film studies, not 35MM commissions. Original footage and licences credited within.", "Utvalget viser lisensierte filmstudier, ikke 35MM-produksjoner. Originalopptak og lisenser er kreditert på prosjektsidene.")}</p>}
    <WorkIndex result={result} locale={locale} />
    <div className="archive-invitation"><p>{t("What are we making next?", "Hva skal vi lage nå?")}</p><Link href="/contact">{t("Start a project", "Start et prosjekt")}<Arrow diagonal /></Link></div>
  </main><Footer /></>;
}
