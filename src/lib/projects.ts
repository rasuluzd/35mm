import { originalProjects } from "./original-films";
import { homeDirectory } from "./home-program";

export type MediaAsset = {
  src?: string; poster: string; mobileSrc?: string; mobilePoster?: string;
  aspectRatio: string; position: string; mobilePosition: string; alt: string;
  status: "temporary" | "final"; captions?: { src: string; language: string; label: string };
};
export type VfxBreakdown = { before: string; after: string; beforeAlt: string; afterAlt: string; caption: string; aspectRatio: string };
export type ProjectCategory = "Commercial" | "Music video" | "Fashion" | "Culture" | "Documentary" | "Movement" | "Atmosphere" | "Portrait" | "VFX" | "CGI" | "Post-production" | "Experiment" | "Campaign";
export type BilingualText = { en: string; nb: string };
export type Credit = { role: string; name: string; url?: string };
export type ProjectStill = { src: string; alt: string; aspectRatio: string; caption?: BilingualText };
export type ProjectModule =
  | { type: "context"; id: string; title: BilingualText; body: BilingualText; detail?: BilingualText }
  | { type: "image"; id: string; image: ProjectStill }
  | { type: "gallery"; id: string; title: BilingualText; images: ProjectStill[] }
  | { type: "video"; id: string; title: BilingualText; media: MediaAsset };
export type Project = {
  slug: string; title: string; category: ProjectCategory; year?: number;
  description: string; note: string; palette: string; study: boolean; client?: string; director?: string;
  directors: { name: string; url?: string }[]; production: string[]; authorship: Credit[];
  tags: string[]; formats: string[]; featured: boolean; featuredOrder?: number;
  archiveStatus: "published" | "unlisted" | "draft"; relatedSlugs: string[];
  translations?: { nb?: { title?: string; description?: string; note?: string } };
  modules: ProjectModule[];
  hero: MediaAsset; film?: MediaAsset; stills: ProjectStill[];
  alternateCuts: { title: string; media: MediaAsset }[]; bts: { title: string; media: MediaAsset }[];
  credits: Credit[]; vfxCredits: Credit[]; postCredits: Credit[]; socialImage: string;
  breakdowns?: VfxBreakdown[];
  deliverables?: string[];
};
function media(key: string, alt: string, portrait = false): MediaAsset {
  return { src: `/media/${key}.mp4`, poster: `/media/${key}-opening.webp`, mobileSrc: `/media/${key}-mobile.mp4`, mobilePoster: `/media/${key}-mobile.webp`, aspectRatio: portrait ? "9 / 16" : "16 / 9", position: "50% 40%", mobilePosition: "50% 40%", alt, status: "temporary" };
}
const street = media("street", "A man in a yellow beanie and denim overalls moves on a brick stoop.");
const court = media("court", "A male basketball player in a white T-shirt dribbles towards the camera on an outdoor court.", true);
const night = media("night", "Cars pass under a Japanese railway bridge at blue hour.");
const boxer = media("boxer", "A young male boxer catches his breath against the red corner of a boxing ring.");
function credits(name: string, url: string) { return [{ role: "Source footage", name, url }, { role: "Licence", name: "Pexels", url: "https://www.pexels.com/license/" }, { role: "Status", name: "Temporary motion study" }]; }
const studyFields = { directors: [], production: [], vfxCredits: [], postCredits: [], archiveStatus: "published" as const };
// Licensed temporary studies, not 35MM commissions. Replace cleared media and credits here.
const studies: Project[] = [
  { ...studyFields, slug: "off-duty", title: "Off duty", category: "Fashion", year: 2026,
    authorship: [{ role: "Source footage", name: "PNW Production" }], tags: ["Fashion", "Casting", "Performance", "Street"], formats: ["Film", "Stills"], featured: true, featuredOrder: 1, relatedSlugs: ["between-rounds"], translations: { nb: { title: "Fri" } },
    modules: [{ type: "context", id: "character", title: { en: "Character before everything.", nb: "Mennesket først." }, body: { en: "A direct look into the lens. Yellow knitwear against faded brick. The location, styling and small shifts in posture give an everyday scene a recognisable visual language.", nb: "Et direkte blikk i linsen. Gult strikk mot slitt murstein. Stedet, stylingen og små bevegelser gir hverdagsscenen et gjenkjennelig visuelt språk." }, detail: { en: "A study in casting, colour and the camera’s relationship with a subject.", nb: "En studie i casting, farger og kameraets forhold til mennesket foran det." } }],
    description: "The street is the set.", note: "A yellow beanie, a brick stoop, a look into the lens. An outdoor casting and streetwear study.",
    palette: "#4b554b", study: true, hero: street, film: street,
    stills: [{ src: "/media/street-detail.webp", alt: "The model changes his pose on the brick stoop.", aspectRatio: "16 / 9" }, { src: "/media/street-last.webp", alt: "Yellow knitwear and pale denim against a dark doorway.", aspectRatio: "16 / 9" }],
    alternateCuts: [], bts: [], credits: credits("PNW Production", "https://www.pexels.com/video/man-posing-and-looking-at-the-camera-7326111/"), socialImage: "/media/street-social.jpg" },
  { ...studyFields, slug: "full-court", title: "Full court", category: "Movement", year: 2026,
    authorship: [{ role: "Source footage", name: "Tima Miroshnichenko" }], tags: ["Sport", "Performance", "Movement"], formats: ["Film", "Portrait", "Stills"], featured: false, relatedSlugs: ["between-rounds"], translations: { nb: { title: "Hele banen" } },
    modules: [{ type: "context", id: "movement", title: { en: "Stay close to the movement.", nb: "Tett på bevegelsen." }, body: { en: "Hands enter the frame before the ball. The player moves towards the camera, then pulls back. A portrait composition concentrates the energy around the body.", nb: "Hendene kommer inn i bildet før ballen. Spilleren beveger seg mot kameraet og trekker seg tilbake. Et stående utsnitt samler energien rundt kroppen." }, detail: { en: "A study in performance, proximity and portrait framing.", nb: "En studie i prestasjon, nærhet og stående format." } }],
    description: "Close enough to feel the bounce.", note: "Ball, hands, footwork. A low camera turns an outdoor court into a performance space.",
    palette: "#b8bcb5", study: true, hero: court, film: court,
    stills: [{ src: "/media/court-detail.webp", alt: "The basketball player moves low over the ball.", aspectRatio: "9 / 16" }, { src: "/media/court-last.webp", alt: "The player faces the camera between dribbles.", aspectRatio: "9 / 16" }],
    alternateCuts: [], bts: [], credits: credits("Tima Miroshnichenko", "https://www.pexels.com/video/man-dribbling-a-ball-on-a-basketball-court-5586538/"), socialImage: "/media/court-social.jpg" },
  { ...studyFields, slug: "night-shift", title: "Night shift", category: "Atmosphere", year: 2026,
    authorship: [{ role: "Source footage", name: "Huu Huynh" }], tags: ["Location", "Light", "Culture"], formats: ["Film", "Stills"], featured: true, featuredOrder: 2, relatedSlugs: ["off-duty"], translations: { nb: { title: "Nattskift" } },
    modules: [{ type: "context", id: "location", title: { en: "Let the location lead.", nb: "La stedet lede." }, body: { en: "Cold blue sky, warm headlights, a line of steel across the frame. Traffic gives the static view its rhythm. The scene changes while the camera holds its position.", nb: "Kald blå himmel, varme frontlys, en stållinje tvers over bildet. Trafikken gir det faste utsnittet rytme. Scenen forandrer seg mens kameraet blir stående." }, detail: { en: "A study in practical light, location and visual rhythm.", nb: "En studie i eksisterende lys, steder og visuell rytme." } }],
    description: "Stay out a little longer.", note: "A railway bridge. Passing headlights. The last blue of the day. A location study built around practical light.",
    palette: "#4b554b", study: true, hero: night, film: night,
    stills: [{ src: "/media/night-detail.webp", alt: "Headlights illuminate the road beneath a railway bridge.", aspectRatio: "16 / 9" }, { src: "/media/night-last.webp", alt: "Traffic passes through the blue-hour Japanese cityscape.", aspectRatio: "16 / 9" }],
    alternateCuts: [], bts: [], credits: credits("Huu Huynh", "https://www.pexels.com/video/a-street-with-cars-driving-under-a-bridge-at-night-17440181/"), socialImage: "/media/night-social.jpg" },
  { ...studyFields, slug: "between-rounds", title: "Between rounds", category: "Portrait", year: 2026,
    authorship: [{ role: "Source footage", name: "KoolShooters" }], tags: ["Sport", "Casting", "Performance", "Portrait"], formats: ["Film", "Stills"], featured: true, featuredOrder: 3, relatedSlugs: ["full-court"], translations: { nb: { title: "Mellom rundene" } },
    modules: [{ type: "context", id: "pause", title: { en: "The pause has its own power.", nb: "Pausen har sin egen kraft." }, body: { en: "The round is over. A boxer rests against the red corner, his breath and small movements carrying the frame. The tension is in what happens between the action.", nb: "Runden er over. En bokser hviler i det røde hjørnet. Pusten og de små bevegelsene bærer bildet. Spenningen ligger mellom slagene." }, detail: { en: "A study in human presence, close framing and restraint.", nb: "En studie i menneskelig nærvær, tette utsnitt og tilbakeholdenhet." } }],
    description: "The moment after the effort.", note: "A boxer rests in the corner. The camera stays close. A portrait study in breath, concentration and the pause before going again.",
    palette: "#b8bcb5", study: true, hero: boxer, film: boxer,
    stills: [{ src: "/media/boxer-detail.webp", alt: "The boxer leans against the red corner padding.", aspectRatio: "16 / 9" }, { src: "/media/boxer-last.webp", alt: "A close view of the boxer resting between rounds.", aspectRatio: "16 / 9" }],
    alternateCuts: [], bts: [], credits: credits("KoolShooters", "https://www.pexels.com/video/a-man-sitting-on-the-corner-of-a-boxing-ring-after-removing-his-punching-gloves-9944596/"), socialImage: "/media/boxer-social.jpg" },
];
// Licensed studies remain addressable for existing studio demonstrations.
export const projects: Project[] = [...originalProjects, ...studies.map(project => ({
  ...project,
  title: project.title.toLocaleUpperCase("en-GB"),
  translations: project.translations?.nb ? {
    ...project.translations,
    nb: { ...project.translations.nb, title: project.translations.nb.title?.toLocaleUpperCase("nb-NO") },
  } : project.translations,
  featured: false,
  archiveStatus: "unlisted" as const,
}))];
export const hasStudies = projects.some((project) => project.archiveStatus === "published" && (project.study || project.hero.status === "temporary"));
export function getProject(slug: string) { return projects.find((project) => project.slug === slug && project.archiveStatus !== "draft"); }
export function projectLabel(project: Project) { return project.study ? "Motion study / Stock footage" : project.client || project.category; }

export function getFeaturedProjects(limit = 2, catalog: Project[] = projects) {
  const rank = (project: Project) => project.featuredOrder !== undefined && project.featuredOrder >= 0 ? project.featuredOrder : Number.MAX_SAFE_INTEGER;
  return catalog.filter((project) => project.archiveStatus === "published" && project.featured)
    .sort((a, b) => rank(a) - rank(b) || (b.year ?? 0) - (a.year ?? 0) || a.slug.localeCompare(b.slug)).slice(0, limit);
}

export function getRelatedProjects(project: Project, limit = 2, catalog: Project[] = projects) {
  const score = (candidate: Project) => {
    const explicit = project.relatedSlugs.indexOf(candidate.slug);
    return (explicit >= 0 ? 1000 - explicit : 0)
      + (candidate.category === project.category ? 20 : 0)
      + candidate.tags.filter((tag) => project.tags.includes(tag)).length * 4
      + candidate.directors.filter((director) => project.directors.some((own) => own.name === director.name)).length * 10
      + (candidate.study === project.study ? 2 : 0);
  };
  return catalog.filter((candidate) => candidate.slug !== project.slug && candidate.archiveStatus === "published")
    .sort((a, b) => score(b) - score(a) || (b.year ?? 0) - (a.year ?? 0) || a.slug.localeCompare(b.slug)).slice(0, limit);
}

export const ARCHIVE_PAGE_SIZE = 24;
// One editorial sequence can grow without excluding newly published work.
const archiveEditorialRank = new Map<string, number>(homeDirectory.map((slug, index) => [slug, index]));
export type ArchiveQuery = { q: string; category: string; year: string; director: string; format: string; client: string; view: "grid" | "index"; page: number };
export type ArchiveParams = Record<string, string | string[] | undefined>;
export type ArchiveFacet = { value: string; count: number };
export type ArchiveResult = {
  items: Project[]; query: ArchiveQuery; total: number; totalPublished: number; pages: number;
  facets: Record<"category" | "year" | "director" | "format" | "client", ArchiveFacet[]>;
};
export function parseArchiveQuery(params: ArchiveParams): ArchiveQuery {
  const value = (key: string) => { const raw = params[key]; return (Array.isArray(raw) ? raw[0] || "" : raw || "").trim().slice(0, 120); };
  const page = Number(value("page"));
  return { q: value("q"), category: value("category"), year: value("year"), director: value("director"), format: value("format"), client: value("client"), view: value("view") === "index" ? "index" : "grid", page: Number.isSafeInteger(page) && page > 0 ? page : 1 };
}
export function archiveHref(query: ArchiveQuery, patch: Partial<ArchiveQuery> = {}) {
  const next = { ...query, ...patch }; const params = new URLSearchParams();
  for (const key of ["q", "category", "year", "director", "format", "client"] as const) if (next[key]) params.set(key, next[key]);
  if (next.view === "index") params.set("view", next.view);
  if (next.page > 1) params.set("page", String(next.page));
  // No fragment: a #hash entry makes the router jump to the anchor on browser Back,
  // which loses the visitor's place in the list.
  return `/work${params.size ? `?${params.toString()}` : ""}`;
}
// Search ignores case and Norwegian letters, so "dor" finds "Dør" and "dognapent" finds "Døgnåpent".
const fold = (value: string) => value.toLocaleLowerCase("nb-NO").replace(/æ/g, "ae").replace(/[øö]/g, "o").replace(/å/g, "a").normalize("NFD").replace(/[̀-ͯ]/g, "");
// Filtering and pagination run in the server component. Only this page of posters is rendered.
// Swap the catalog for a CMS/database query at this boundary when publishing volume requires it.
// `describe` adds the words a visitor can see on the page (localized category names, captions).
export function queryArchive(query: ArchiveQuery, catalog: Project[] = projects, describe?: (project: Project) => string): ArchiveResult {
  const published = catalog.filter((project) => project.archiveStatus === "published");
  const values = (project: Project, key: keyof ArchiveResult["facets"]) => key === "director" ? [...project.directors.map((director) => director.name), ...(project.director ? [project.director] : [])] : key === "format" ? project.formats : key === "client" ? project.client ? [project.client] : [] : project[key] === undefined ? [] : [String(project[key])];
  const terms = fold(query.q).split(/\s+/).filter(Boolean);
  const searchable = published.filter((project) => {
    if (!terms.length) return true;
    const text = fold([project.title, project.translations?.nb?.title, project.description, project.note, project.client, project.category, project.year, project.director, ...project.directors.map((director) => director.name), ...project.authorship.map((author) => author.name), ...project.production, ...project.tags, ...project.formats, describe?.(project)].filter(Boolean).join(" "));
    return terms.every((term) => text.includes(term));
  });
  const keys = ["category", "year", "director", "format", "client"] as const;
  const matches = (project: Project, except?: string) => keys.every((key) => key === except || !query[key] || values(project, key).includes(query[key]));
  const rank = (project: Project) => archiveEditorialRank.get(project.slug) ?? Number.MAX_SAFE_INTEGER;
  const matched = searchable.filter((project) => matches(project)).sort((a, b) => rank(a) - rank(b) || (b.year ?? 0) - (a.year ?? 0) || a.title.localeCompare(b.title) || a.slug.localeCompare(b.slug));
  const facets = Object.fromEntries(keys.map((key) => {
    const counts = new Map<string, number>();
    searchable.filter((project) => matches(project, key)).forEach((project) => [...new Set(values(project, key))].forEach((value) => counts.set(value, (counts.get(value) || 0) + 1)));
    return [key, [...counts].map(([value, count]) => ({ value, count })).sort((a, b) => key === "year" ? Number(b.value) - Number(a.value) : a.value.localeCompare(b.value))];
  })) as ArchiveResult["facets"];
  const pages = Math.max(1, Math.ceil(matched.length / ARCHIVE_PAGE_SIZE)); const page = Math.min(query.page, pages);
  return { items: matched.slice((page - 1) * ARCHIVE_PAGE_SIZE, page * ARCHIVE_PAGE_SIZE), query: { ...query, page }, total: matched.length, totalPublished: published.length, pages, facets };
}
