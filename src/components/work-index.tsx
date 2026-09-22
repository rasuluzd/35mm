import Link from "next/link";
import { ARCHIVE_PAGE_SIZE, archiveHref, type ArchiveQuery, type ArchiveResult } from "@/lib/projects";
import { categoryLabel, localizedMedia, localizedProject, type Locale } from "@/lib/language";
import { originalFilms } from "@/lib/original-films";
import { selectedStillFor } from "@/lib/selected-stills";
import { displayFilmTitle } from "@/lib/display-film-title";
import { ArchiveOriginLink, ArchiveScrollRestore } from "./archive-origin-link";
import { PosterImage } from "./poster-image";
import { ArchiveReel, type ReelItem } from "./directors-cut/archive-reel";
import "./directors-cut/somesuch-archive.css";
import "./directors-cut/work-archive.css";

type Props = { result: ArchiveResult; locale: Locale };
export function WorkIndex({ result, locale }: Props) {
  const { query, facets, items, total, totalPublished, pages } = result;
  const t = (en: string, nb: string) => locale === "en" ? en : nb;
  const facetLabel = (key: string, value: string) => key === "format" && value === "Landscape" ? t("Landscape", "Liggende") : key === "format" && value === "Portrait" ? t("Portrait", "Stående") : value;
  const filters = ([
    ["year", t("Year", "År")], ["director", t("Director", "Regissør")], ["format", t("Format", "Format")], ["client", t("Client", "Kunde")],
  ] as const).filter(([key]) => Boolean(query[key]) || (totalPublished >= 12 && facets[key].length > 1));
  const active = Boolean(query.q || query.category || query.year || query.director || query.format || query.client);
  const advancedActive = Boolean(query.year || query.director || query.format || query.client);
  const visiblePages = [...new Set([1, query.page - 1, query.page, query.page + 1, pages])].filter((page) => page >= 1 && page <= pages).sort((a, b) => a - b);
  const hiddenFields = (except: (keyof ArchiveQuery)[]) => (["category", "year", "director", "format", "client", "view"] as const).filter((key) => !except.includes(key) && query[key]).map((key) => <input type="hidden" key={key} name={key} value={query[key]} />);
  const hasYears = items.some(project => project.year !== undefined);
  const reel: ReelItem[] = items.map((source) => {
    const project = localizedProject(source, locale); const film = originalFilms.find((entry) => entry.id === project.slug);
    const title = displayFilmTitle(project.slug, project.title); const media = localizedMedia(project.hero, locale);
    return { slug: project.slug, title, ratio: project.hero.aspectRatio, duration: film?.duration,
      meta: film ? t(film.category, film.categoryNb) : categoryLabel(project.category, locale),
      label: `${t("Explore", "Utforsk")} ${title}`, media: { ...media, poster: selectedStillFor(project.slug, media.poster) } };
  });

  return <section className="archive-index ss-archive-index wk" id="archive" aria-labelledby="archive-title" data-archive-view={query.view} data-filtered={active}>
    <ArchiveScrollRestore />
    <h2 id="archive-title" className="sr-only">{t("All work", "Alle prosjekter")}</h2>
    <nav className="archive-categories" aria-label={t("Filter by category", "Filtrer etter kategori")}>
      <Link href={archiveHref(query, { category: "", page: 1 })} prefetch={false} aria-current={!query.category ? "true" : undefined}>{t("All", "Alle")}</Link>
      {facets.category.map((category) => <span className="archive-category" key={category.value}><span className="archive-slash" aria-hidden="true">/</span><Link href={archiveHref(query, { category: category.value, page: 1 })} prefetch={false} aria-current={query.category === category.value ? "true" : undefined}>{categoryLabel(category.value, locale)}<span className="archive-category-count">{category.count}</span></Link></span>)}
      {query.category && !facets.category.some((category) => category.value === query.category) && <span className="archive-unavailable"><span className="archive-slash" aria-hidden="true">/</span>{categoryLabel(query.category, locale)} <span>0</span></span>}
    </nav>
    <div className="archive-toolbar">
      <form action="/work#archive" className="archive-search" role="search">
        {hiddenFields([])}<label htmlFor="work-search">{t("Search work", "Søk i prosjektene")}</label>
        <div><input id="work-search" name="q" type="search" defaultValue={query.q} maxLength={120} placeholder={t("Title, brand, subject…", "Tittel, merkevare, tema…")} /><button type="submit">{t("Search", "Søk")}</button></div>
      </form>
      <nav className="archive-views" aria-label={t("Project presentation", "Visning av prosjekter")}>
        <Link href={archiveHref(query, { view: "grid" })} prefetch={false} aria-current={query.view === "grid" ? "true" : undefined}>{t("Frames", "Bilder")}</Link>
        <Link href={archiveHref(query, { view: "index" })} prefetch={false} aria-current={query.view === "index" ? "true" : undefined}>{t("Index", "Liste")}</Link>
      </nav>
    </div>
    {filters.length > 0 && <details className="archive-advanced" open={advancedActive}>
      <summary>{t("More filters", "Flere filtre")}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.5" /></svg></summary>
      <form action="/work#archive" className="archive-facets">
      {hiddenFields(filters.map(([key]) => key))}{query.q && <input type="hidden" name="q" value={query.q} />}
      {filters.map(([key, name]) => <label key={key}>{name}<select name={key} defaultValue={query[key]}><option value="">{t("All", "Alle")}</option>{facets[key].map((option) => <option value={option.value} key={option.value}>{facetLabel(key, option.value)} ({option.count})</option>)}{query[key] && !facets[key].some((option) => option.value === query[key]) && <option value={query[key]}>{facetLabel(key, query[key])} (0)</option>}</select></label>)}
      <button type="submit">{t("Apply filters", "Bruk filtre")}</button>
      </form>
    </details>}
    <div className="archive-results-status"><p role="status">{total === 0 ? t("No matching projects", "Ingen treff") : total > ARCHIVE_PAGE_SIZE ? `${(query.page - 1) * ARCHIVE_PAGE_SIZE + 1}–${Math.min(query.page * ARCHIVE_PAGE_SIZE, total)} ${t("of", "av")} ${total}` : `${total} ${total === 1 ? t("project", "prosjekt") : t("projects", "prosjekter")}`}{query.q && <span> {t("for", "for")} “{query.q}”</span>}</p>{active && <Link href={archiveHref({ ...query, q: "", category: "", year: "", director: "", format: "", client: "", page: 1 })} prefetch={false}>{t("Clear filters", "Nullstill filtre")}</Link>}</div>
    {total === 0 ? <div className="archive-empty"><h3>{t("No matching work.", "Ingen prosjekter funnet.")}</h3><p>{t("Try another title, brand or subject, or see all projects.", "Prøv en annen tittel, merkevare eller et annet tema, eller se alle prosjektene.")}</p><Link href="/work#archive">{t("See all work", "Se alle prosjekter")}</Link></div> : query.view === "grid" ? <ArchiveReel items={reel} /> : <div className="archive-table" data-has-years={hasYears}>
      <div className="archive-table-head" aria-hidden="true"><span>{t("Project", "Prosjekt")}</span><span>{t("Category / Credits", "Kategori / Kreditering")}</span>{hasYears && <span>{t("Year", "År")}</span>}</div>
      {items.map((source) => { const project = localizedProject(source, locale); const author = project.directors.map((director) => director.name).join(", ") || project.director || project.authorship.map((credit) => credit.name).join(", "); return <ArchiveOriginLink href={`/work/${project.slug}`} className="archive-table-row" data-work-id={project.slug} key={project.slug} prefetch={false}><div className="archive-table-project"><PosterImage src={selectedStillFor(project.slug, project.hero.poster)} alt="" fallbackLabel={t("The film image could not load.", "Filmbildet kunne ikke lastes.")} width={136} height={90} /><div><h3>{displayFilmTitle(project.slug, project.title)}</h3>{(project.study || project.client) && <small>{project.study ? t("Licensed motion study", "Lisensiert filmstudie") : project.client}</small>}</div></div><div className="archive-table-info"><span>{categoryLabel(project.category, locale)}</span>{author && <small>{author}</small>}</div>{hasYears && <span className="archive-table-year">{project.year}</span>}</ArchiveOriginLink>; })}
    </div>}
    {pages > 1 && <nav className="archive-pagination" aria-label={t("Project pages", "Prosjektsider")}>
      {query.page > 1 ? <Link href={archiveHref(query, { page: query.page - 1 })} prefetch={false}>{t("Previous", "Forrige")}</Link> : <span aria-disabled="true">{t("Previous", "Forrige")}</span>}
      <div>{visiblePages.map((page, index) => <span key={page}>{index > 0 && page - visiblePages[index - 1] > 1 && <span className="archive-page-gap" aria-hidden="true">…</span>}<Link href={archiveHref(query, { page })} prefetch={false} aria-label={`${t("Page", "Side")} ${page}`} aria-current={query.page === page ? "page" : undefined}>{page}</Link></span>)}</div>
      {query.page < pages ? <Link href={archiveHref(query, { page: query.page + 1 })} prefetch={false}>{t("Next", "Neste")}</Link> : <span aria-disabled="true">{t("Next", "Neste")}</span>}
    </nav>}
  </section>;
}
