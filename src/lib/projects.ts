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
  description: string; note: string; palette: string; client?: string; director?: string;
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
// The archive is the supplied films only. The four licensed stock studies that used to sit unlisted beside them
// (with their licence notes) are retired; their encodes stay in public/media for provenance only.
export const projects: Project[] = originalProjects;
export function getProject(slug: string) { return projects.find((project) => project.slug === slug && project.archiveStatus !== "draft"); }

/** The three shelves of /work: its filter and its headings. A caption keeps the film's own category. */
export const archiveShelves = [
  { id: "reklame", title: { en: "Commercial work", nb: "Reklame" } },
  { id: "kultur", title: { en: "Film and culture", nb: "Film og kultur" } },
  { id: "portrett", title: { en: "Portraits and travel", nb: "Portrett og reise" } },
] as const;
export type ArchiveShelf = (typeof archiveShelves)[number]["id"];
const shelves: Record<ProjectCategory, ArchiveShelf> = {
  Campaign: "reklame", Commercial: "reklame", Fashion: "reklame", CGI: "reklame", VFX: "reklame", "Post-production": "reklame",
  Culture: "kultur", "Music video": "kultur", Documentary: "kultur", Movement: "kultur", Experiment: "kultur",
  Portrait: "portrett", Atmosphere: "portrett",
};
export const shelfOf = (project: Project) => shelves[project.category];

// Everything published stands on one page; pages appear once the archive outgrows it.
export const ARCHIVE_PAGE_SIZE = 60;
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
  // Links from before the shelves carry a single category; they open the shelf it stands on.
  const category = value("category");
  return { q: value("q"), category: Object.hasOwn(shelves, category) ? shelves[category as ProjectCategory] : category, year: value("year"), director: value("director"), format: value("format"), client: value("client"), view: value("view") === "index" ? "index" : "grid", page: Number.isSafeInteger(page) && page > 0 ? page : 1 };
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
  const values = (project: Project, key: keyof ArchiveResult["facets"]) => key === "director" ? [...project.directors.map((director) => director.name), ...(project.director ? [project.director] : [])] : key === "format" ? project.formats : key === "client" ? project.client ? [project.client] : [] : key === "category" ? [shelfOf(project)] : project[key] === undefined ? [] : [String(project[key])];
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
