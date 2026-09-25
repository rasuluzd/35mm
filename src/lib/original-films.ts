import type { MediaAsset, Project, ProjectCategory } from "./projects";

type WorkEntry = {
  id: string; title: string; category: string; categoryNb: string;
  archiveCategory: ProjectCategory; duration: string; ratio: string; silent?: boolean;
  alt: string; detailAlt: string; related?: string[]; mediaId?: string;
};

// Display names describe supplied edits, without inferring clients, credits or years.
// The original six positions stay stable for retained direction previews.
const entries: WorkEntry[] = [
  { id: "ilden", title: "Ilden puster liv", category: "Culture", categoryNb: "Kultur", archiveCategory: "Culture", duration: "1:36", ratio: "16 / 9", alt: "A figure in warm light stands before a blue gate, surrounded by fire.", detailAlt: "A face in warm light in Ilden puster liv.", related: ["pauserommet", "spillervinne"] },
  { id: "tokyo", title: "Døgnåpent", category: "City portrait / Tokyo", categoryNb: "Byportrett / Tokyo", archiveCategory: "Portrait", duration: "0:20", ratio: "391 / 270", alt: "People and illuminated signs on a street in Tokyo.", detailAlt: "Pedestrians passing the camera in Tokyo.", related: ["passages", "oslo"] },
  { id: "oslo", title: "Øyekontakt", category: "City portrait / Oslo", categoryNb: "Byportrett / Oslo", archiveCategory: "Portrait", duration: "0:23", ratio: "391 / 270", alt: "People, buildings and passing trams in Oslo.", detailAlt: "A man walks toward the camera in an Oslo street.", related: ["tokyo", "hoang"] },
  { id: "jewels", title: "Iskaldt", category: "Product", categoryNb: "Produkt", archiveCategory: "Commercial", duration: "0:20", ratio: "16 / 9", alt: "A close-up of silver, diamond-set dental jewellery on a pink cast.", detailAlt: "A macro view of the stones and metal in dental jewellery.", related: ["the-team", "texyy"] },
  { id: "megamo", title: "Overhand", category: "Sport / Apparel", categoryNb: "Sport / Bekledning", archiveCategory: "Commercial", duration: "0:31", ratio: "391 / 270", alt: "Boxers training in Overhand apparel, surrounded by red ring ropes.", detailAlt: "Two boxers spar in headguards and gloves inside a boxing ring.", related: ["the-team", "darlig-taper"] },
  { id: "texyy", title: "Svarte hansker", category: "JØNK / Social", categoryNb: "JØNK / Sosialt innhold", archiveCategory: "Campaign", duration: "0:18", ratio: "9 / 16", alt: "A freshly assembled burger filmed up close in a kitchen.", detailAlt: "A burger held in a gloved hand in a kitchen.", related: ["the-team", "jewels"] },
  { id: "the-team", title: "Dør til dør", category: "Motionview × Festningen / Campaign", categoryNb: "Motionview × Festningen / Kampanje", archiveCategory: "Campaign", duration: "0:38", ratio: "5 / 4", alt: "Streetwear portraits and turquoise clothing against orange graphic backgrounds.", detailAlt: "Two models and clothing cutouts arranged against an orange background.", related: ["megamo", "texyy"] },
  { id: "hoang", title: "Operation Deichman", category: "Portrait", categoryNb: "Portrett", archiveCategory: "Portrait", duration: "0:20", ratio: "391 / 270", alt: "A man in dark clothing and sunglasses among escalators and library shelves.", detailAlt: "A man seen from above among the diagonal lines of escalators.", related: ["oslo", "the-team"] },
  { id: "brodre", title: "Brødre", category: "Short-form", categoryNb: "Kortformat", archiveCategory: "Culture", duration: "0:54", ratio: "391 / 270", alt: "Friends run, ride a scooter and walk together on an Oslo street.", detailAlt: "A close-up of a man wearing sunglasses on a city street.", related: ["darlig-taper", "lokern"] },
  { id: "darlig-taper", title: "Dårlig taper", category: "Short-form", categoryNb: "Kortformat", archiveCategory: "Culture", duration: "0:53", ratio: "5 / 4", alt: "Friends playing basketball on an outdoor court in warm evening light.", detailAlt: "A basketball drops through the hoop, seen from below.", related: ["brodre", "megamo"] },
  { id: "spillervinne", title: "Spiller for å vinne", category: "Music / Culture", categoryNb: "Musikk / Kultur", archiveCategory: "Music video", duration: "1:00", ratio: "16 / 9", alt: "A white car at night and a hooded man moving through a lit passage.", detailAlt: "A hooded man beneath the lights outside a building at night.", related: ["ilden", "pauserommet"] },
  { id: "lokern", title: "Lokern", category: "Short-form", categoryNb: "Kortformat", archiveCategory: "Culture", duration: "0:20", ratio: "16 / 9", alt: "A man waits by a lamp-lit footpath and a blue doorway at night.", detailAlt: "A close-up of a diamond bracelet under blue and red light.", related: ["brodre", "spillervinne"] },
  { id: "pauserommet", title: "Pauserommet", category: "Culture", categoryNb: "Kultur", archiveCategory: "Culture", duration: "1:15", ratio: "64 / 27", alt: "People cross the frame in front of a tall wall covered with climbing plants.", detailAlt: "An overhead view of a man on a paved path beside outdoor steps.", related: ["ilden", "spillervinne"] },
  { id: "passages", silent: true, title: "Stille passasjer", category: "Visual essay / Japan", categoryNb: "Visuelt essay / Japan", archiveCategory: "Atmosphere", duration: "0:14", ratio: "16 / 9", alt: "Green hills, a rickshaw, Tokyo neon and a train crossing beside the sea.", detailAlt: "A train passes a coastal crossing in the blue light of dusk.", related: ["tokyo", "oslo"] },
  { id: "solstreif", mediaId: "shadows-of-evil", title: "Avreise", category: "Short-form", categoryNb: "Kortformat", archiveCategory: "Culture", duration: "0:17", ratio: "16 / 9", alt: "A man in a cream suit beside a vintage car under a turquoise sky.", detailAlt: "A man looks through the open window of a cream-coloured vintage car.", related: ["ilden", "pauserommet"] },
];

export const originalFilms = entries.map((item) => {
  const base = `/media/films/${item.mediaId || item.id}`;
  const media: MediaAsset = { src: `${base}.mp4`, mobileSrc: `${base}-mobile.mp4`, poster: `${base}.webp`, mobilePoster: `${base}-mobile.webp`, aspectRatio: item.ratio, position: "50% 50%", mobilePosition: "50% 50%", alt: item.alt, status: "final" };
  return { ...item, title: item.title.toLocaleUpperCase("nb-NO"), media, film: { ...media, src: `${base}-full.mp4`, mobileSrc: `${base}-full-mobile.mp4` }, detail: `${base}-detail.webp` };
});
export type OriginalFilm = (typeof originalFilms)[number];
export function originalFilm(id: string): OriginalFilm {
  const item = originalFilms.find((project) => project.id === id);
  if (!item) throw new Error(`Unknown work: ${id}`);
  return item;
}
export const originalProjects: Project[] = originalFilms.map((item) => ({
  slug: item.id, title: item.title, category: item.archiveCategory,
  description: item.title, note: "", palette: "#171a1b", study: false,
  directors: [], production: [], authorship: [], tags: [item.category],
  formats: [item.ratio === "9 / 16" ? "Portrait" : "Landscape"],
  featured: true, featuredOrder: ["ilden", "the-team", "solstreif", "megamo", "jewels", "texyy", "spillervinne", "pauserommet", "hoang", "tokyo", "brodre", "darlig-taper", "oslo", "lokern", "passages"].indexOf(item.id), archiveStatus: "published", relatedSlugs: item.related || [],
  modules: [], hero: item.media, film: item.film,
  stills: [{ src: item.detail, alt: item.detailAlt, aspectRatio: item.ratio }],
  alternateCuts: [], bts: [], credits: [], vfxCredits: [], postCredits: [], socialImage: item.media.poster,
}));


