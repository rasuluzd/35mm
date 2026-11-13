import Link from "next/link";
import Form from "next/form";
import { ViewTransition, type CSSProperties } from "react";
import { ARCHIVE_PAGE_SIZE, archiveHref, projects, queryArchive, type ArchiveFacet, type ArchiveQuery, type ArchiveResult } from "@/lib/projects";
import { categoryLabel, localizedMedia, localizedProject, type Locale } from "@/lib/language";
import { originalFilms } from "@/lib/original-films";
import { displayFilmTitle } from "@/lib/display-film-title";
import { ArchiveOriginLink, ArchiveScrollRestore } from "./archive-origin-link";
import { PosterImage } from "./poster-image";
import { ArchiveChipRail, ArchiveReel, ArchiveReturn, CaptionMeta, type ReelItem } from "./directors-cut/archive-reel";
import "./directors-cut/work-archive.css";
import { workPath } from "@/lib/work-paths";

// Client-facing work first, then the studio's own films. New categories follow alphabetically.
const categoryOrder = ["Campaign", "Commercial", "Music video", "Culture", "Portrait", "Atmosphere"];
const categoryRank = (value: string) => { const index = categoryOrder.indexOf(value); return index < 0 ? categoryOrder.length : index; };
// A facet earns a control once it separates the archive into groups, not single films.
const useful = (options: ArchiveFacet[]) => options.filter((option) => option.count >= 2).length >= 2;
const aspectOf = (ratio: string) => { const [width, height] = ratio.split("/").map(Number); return width > 0 && height > 0 ? width / height : 16 / 9; };

// Every category name in both languages. A caption detail that repeats one of them is dropped,
// so "Byportrett / Oslo" under Portrett reads "Portrett · Oslo", never a second, competing category.
const categoryWords = [...new Set(projects.map((project) => project.category))]
  .flatMap((category) => [category, categoryLabel(category, "en"), categoryLabel(category, "nb")])
  .map((word) => word.toLocaleLowerCase("nb-NO"));
function captionDetails(detail: string | undefined) {
  if (!detail) return [];
  const kept = detail.split(/\s+[/·|]\s+/).map((part) => part.trim()).filter((part) => {
    const word = part.toLocaleLowerCase("nb-NO");
    return word && !categoryWords.some((category) => word.includes(category) || category.includes(word));
  });
  return [...new Set(kept)];
}

function ArrowIcon() { return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" /></svg>; }
function SearchIcon() { return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6" stroke="currentColor" strokeWidth="1.5" /><path d="m15 15 5 5" stroke="currentColor" strokeWidth="1.5" /></svg>; }

type Props = { result: ArchiveResult; locale: Locale };
export function WorkIndex({ result, locale }: Props) {
  const { query, facets, items, total, totalPublished, pages } = result;
  const t = (en: string, nb: string) => locale === "en" ? en : nb;
  const films = (count: number) => count === 1 ? "film" : t("films", "filmer");
  const facetLabel = (key: string, value: string) => key === "format" && value === "Landscape" ? t("Landscape", "Liggende") : key === "format" && value === "Portrait" ? t("Portrait", "Stående") : value;
  const filters = ([
    ["year", t("Year", "År")], ["director", t("Director", "Regissør")], ["format", t("Format", "Format")], ["client", t("Client", "Kunde")],
  ] as const).filter(([key]) => Boolean(query[key]) || (totalPublished >= 12 && useful(facets[key])));
  const active = Boolean(query.q || query.category || query.year || query.director || query.format || query.client);
  const advancedActive = Boolean(query.year || query.director || query.format || query.client);
  const reset = archiveHref({ ...query, q: "", category: "", year: "", director: "", format: "", client: "", page: 1 });
  const visiblePages = [...new Set([1, query.page - 1, query.page, query.page + 1, pages])].filter((page) => page >= 1 && page <= pages).sort((a, b) => a - b);
  const hiddenFields = (except: (keyof ArchiveQuery)[]) => (["category", "year", "director", "format", "client", "view"] as const).filter((key) => !except.includes(key) && query[key] && !(key === "view" && query.view === "grid")).map((key) => <input type="hidden" key={key} name={key} value={query[key]} />);
  const allCount = facets.category.reduce((sum, category) => sum + category.count, 0);
  // A search that finds nothing anywhere would leave the rail as a single "All 0" chip pointing at
  // this same page. The rail then shows the whole archive instead, each chip clearing the search.
  const unsearched = query.q && allCount === 0 ? queryArchive({ ...query, q: "", page: 1 }).facets.category : null;
  const railFacets = unsearched ?? facets.category;
  const railAll = railFacets.reduce((sum, category) => sum + category.count, 0);
  const railHref = (category: string) => archiveHref(query, { category, page: 1, ...(unsearched ? { q: "" } : {}) });
  const current = (category: string) => !unsearched && query.category === category ? "true" : undefined;
  const categories = [...railFacets].sort((a, b) => categoryRank(a.value) - categoryRank(b.value) || a.value.localeCompare(b.value));
  const offset = (query.page - 1) * ARCHIVE_PAGE_SIZE;
  const count = (value: number) => <span className="wk-chip-count"><span className="sr-only">, </span>{value}<span className="sr-only"> {films(value)}</span></span>;
  // The film's own opening frame on every device and in both views, so a film never changes face.
  const reel: ReelItem[] = items.map((source) => {
    const project = localizedProject(source, locale); const film = originalFilms.find((entry) => entry.id === project.slug);
    const title = displayFilmTitle(project.slug, project.title);
    return { slug: project.slug, title, ratio: project.hero.aspectRatio, duration: film?.duration,
      kind: categoryLabel(project.category, locale), details: captionDetails(film ? t(film.category, film.categoryNb) : undefined),
      label: `${t("Explore", "Utforsk")} ${title}`, media: localizedMedia(project.hero, locale) };
  });
  const status = total === 0 ? t("No matches", "Ingen treff")
    : pages > 1 ? `${offset + 1}–${Math.min(offset + ARCHIVE_PAGE_SIZE, total)} ${t("of", "av")} ${total} ${films(total)}`
    : query.q ? `${total} ${t(total === 1 ? "result" : "results", "treff")}` : `${total} ${films(total)}`;
  const showStatus = total > 0 && Boolean(query.q || advancedActive || pages > 1);

  // Filters change the list below the controls, so the page keeps its place (scroll={false}).
  return <section className="wk" id="archive" aria-labelledby="archive-title" data-archive-view={query.view} data-filtered={active}>
    <ArchiveScrollRestore />
    <ArchiveReturn />
    <h2 id="archive-title" className="sr-only">{t("All work", "Alle filmer")}</h2>
    <div className="wk-bar">
      {/* "All" stays put beside the rail, so the way back never scrolls out of reach. */}
      <ArchiveChipRail label={t("Filter by category", "Filtrer etter kategori")} active={unsearched ? "" : query.category}
        lead={<Link className="wk-chip" href={railHref("")} scroll={false} prefetch={false} aria-current={current("")}>{t("All", "Alle")}{count(railAll)}</Link>}>
        {categories.map((category) => <Link className="wk-chip" key={category.value} href={railHref(category.value)} scroll={false} prefetch={false} aria-current={current(category.value)}>{categoryLabel(category.value, locale)}{count(category.count)}</Link>)}
        {!unsearched && query.category && !facets.category.some((category) => category.value === query.category) && <span className="wk-chip" aria-current="true">{categoryLabel(query.category, locale)}{count(0)}</span>}
      </ArchiveChipRail>
      <div className="wk-tools">
        {/* Search runs across every category; the rail then shows where the matches are. */}
        <Form action="/work" scroll={false} prefetch={false} className="wk-search" role="search">
          {hiddenFields(["category"])}
          <label htmlFor="work-search" className="sr-only">{t("Search the work", "Søk i arbeidene")}</label>
          <input key={query.q} id="work-search" name="q" type="search" enterKeyHint="search" autoComplete="off" defaultValue={query.q} maxLength={120} placeholder={t("Search the work", "Søk i arbeidene")} />
          <button type="submit" aria-label={t("Search", "Søk")}><SearchIcon /></button>
        </Form>
        <nav className="wk-views" aria-label={t("Presentation", "Visning")}>
          <Link href={archiveHref(query, { view: "grid" })} scroll={false} prefetch={false} aria-current={query.view === "grid" ? "true" : undefined}>{t("Frames", "Bilder")}</Link>
          <Link href={archiveHref(query, { view: "index" })} scroll={false} prefetch={false} aria-current={query.view === "index" ? "true" : undefined}>{t("Index", "Liste")}</Link>
        </nav>
      </div>
    </div>
    {filters.length > 0 && <details className="wk-more" open={advancedActive}>
      <summary>{t("More filters", "Flere filtre")}<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth="1.5" /></svg></summary>
      <Form action="/work" scroll={false} prefetch={false} className="wk-facets">
        {hiddenFields(filters.map(([key]) => key))}{query.q && <input type="hidden" name="q" value={query.q} />}
        {filters.map(([key, name]) => <label key={key}>{name}<select name={key} defaultValue={query[key]}><option value="">{t("All", "Alle")}</option>{facets[key].map((option) => <option value={option.value} key={option.value}>{facetLabel(key, option.value)} ({option.count})</option>)}{query[key] && !facets[key].some((option) => option.value === query[key]) && <option value={query[key]}>{facetLabel(key, query[key])} (0)</option>}</select></label>)}
        <button type="submit">{t("Apply", "Bruk")}</button>
      </Form>
    </details>}
    <div className={showStatus ? "wk-status" : "sr-only"}>
      <p role="status">{status}{query.q && <span> {t("for", "for")} «{query.q}»</span>}</p>
      {showStatus && active && <Link href={reset} scroll={false} prefetch={false}>{t("Clear", "Nullstill")}</Link>}
    </div>
    {total === 0 ? <div className="wk-empty">
      <h3>{t("No matches", "Ingen treff")}</h3>
      {query.category && allCount > 0 ? <>
        <p>{t(`Nothing in ${categoryLabel(query.category, locale)}${query.q ? ` for “${query.q}”` : ""}, but ${allCount} ${films(allCount)} in other categories.`, `Ingenting i ${categoryLabel(query.category, locale)}${query.q ? ` for «${query.q}»` : ""}, men ${allCount} ${films(allCount)} i andre kategorier.`)}</p>
        <Link href={archiveHref(query, { category: "", page: 1 })} scroll={false} prefetch={false}>{t(`Show ${allCount} ${films(allCount)}`, `Vis ${allCount} ${films(allCount)}`)}</Link>
      </> : <>
        <p>{query.q ? t(`No film matches “${query.q}”. Try another word, or see all ${totalPublished} films.`, `Ingen filmer passer til «${query.q}». Prøv et annet ord, eller se alle ${totalPublished} filmene.`) : t(`No film matches these filters. See all ${totalPublished} films instead.`, `Ingen filmer passer til disse filtrene. Se alle ${totalPublished} filmene i stedet.`)}</p>
        <Link href={reset} scroll={false} prefetch={false}>{t("See all films", "Se alle filmene")}</Link>
      </>}
    </div> : query.view === "grid" ? <ArchiveReel items={reel} /> : <ol className="wk-list">
      {reel.map((item, index) => <li key={item.slug}><ArchiveOriginLink href={workPath(item.slug)} className="wk-row" data-work-id={item.slug} prefetch={false} aria-label={item.label}>
        <span className="wk-row-no" aria-hidden="true">{String(offset + index + 1).padStart(2, "0")}</span>
        <span className="wk-row-thumb" style={{ "--row-ratio": item.ratio, "--row-aspect": aspectOf(item.ratio) } as CSSProperties}>
          <ViewTransition name={`film-${item.slug}`} share="morph" default="none">
            <span className="wk-row-frame"><PosterImage src={item.media.poster} alt="" fill sizes="(max-width: 759px) 120px, 176px" fallbackLabel={t("Image unavailable", "Bildet mangler")} /></span>
          </ViewTransition>
        </span>
        <span className="wk-row-text"><h3>{item.title}</h3><small><CaptionMeta kind={item.kind} details={item.details} /></small></span>
        {item.duration && <span className="wk-row-duration">{item.duration}</span>}
      </ArchiveOriginLink></li>)}
    </ol>}
    {pages > 1 && <nav className="wk-pages" aria-label={t("Pages", "Sider")}>
      {query.page > 1 ? <Link href={archiveHref(query, { page: query.page - 1 })} prefetch={false}>{t("Previous", "Forrige")}</Link> : <span aria-disabled="true">{t("Previous", "Forrige")}</span>}
      <div>{visiblePages.map((page, index) => <span key={page}>{index > 0 && page - visiblePages[index - 1] > 1 && <span className="wk-page-gap" aria-hidden="true">…</span>}<Link href={archiveHref(query, { page })} prefetch={false} aria-label={`${t("Page", "Side")} ${page}`} aria-current={query.page === page ? "page" : undefined}>{page}</Link></span>)}</div>
      {query.page < pages ? <Link href={archiveHref(query, { page: query.page + 1 })} prefetch={false}>{t("Next", "Neste")}</Link> : <span aria-disabled="true">{t("Next", "Neste")}</span>}
    </nav>}
    {/* A filtered link closes with the way into the rest of the archive. */}
    {active && total > 0 && <div className="wk-close">
      <p>{t("Showing", "Viser")} <span>{total}</span> {t("of", "av")} {totalPublished} {films(totalPublished)}</p>
      <Link href={reset} prefetch={false}>{t(`See all ${totalPublished} films`, `Se alle ${totalPublished} filmene`)}<ArrowIcon /></Link>
    </div>}
  </section>;
}
