// These are placements, not claims that separate edits belong to one campaign.
// The JØNK wall (one entry for twenty-five social clips) sits beside the campaigns; its clips are unlisted.
export const homeDirectory = ["the-team", "pakken", "jonk", "texyy", "fairlane", "savastan", "flamme", "ilden", "jewels", "megamo", "grasrota", "spillervinne", "brodre", "pauserommet", "lalux", "glans", "darlig-taper", "hoang", "tokyo", "osaka", "guangzhou", "lokern", "gatelys", "passages", "utoya"] as const;

// Silent cuts made for the old split-screen hero, now used by the service pages. Each poster is its loop's first frame;
// phones get a portrait reframe of the same shots. Cut by scripts/encode-klippet.py.
const heroEdit = (id: string) => ({
  src: `/media/klippet/${id}-hero.mp4`, poster: `/media/klippet/${id}-hero.webp`,
  mobileSrc: `/media/klippet/${id}-hero-mobile.mp4`, mobilePoster: `/media/klippet/${id}-hero-mobile.webp`,
});
export const openingEdits = {
  tokyo: heroEdit("tokyo"), grasrota: heroEdit("grasrota"), fairlane: heroEdit("fairlane"),
  hoang: heroEdit("hoang"), "darlig-taper": heroEdit("darlig-taper"),
};

// The film programme after the hero: street ensemble, sport, then night and fire.
export const programmeFilms = ["pauserommet", "megamo", "ilden"] as const;
export type ProgrammeFilm = (typeof programmeFilms)[number];

// Silent preview edits for the programme, cut from the source masters with straight cuts (no retiming).
// Landscape serves wide screens and the desktop cut; portrait is a 9:16 reframe of the same shots for phone screenings.
// Pauserommet: the walker with the envelope, then the chase. Overhand: the red gloves, shadow boxing, the corner, sparring.
// Ilden: the blue portrait, the court catching fire, the eye. scripts/encode-klippet.py cuts them and records their posters.
export const programmeMedia: Record<ProgrammeFilm, { landscape: { src: string; poster: string }; portrait: { src: string; poster: string } }> = {
  pauserommet: {
    landscape: { src: "/media/klippet/pauserommet.mp4", poster: "/media/klippet/pauserommet.webp" },
    portrait: { src: "/media/klippet/pauserommet-portrait.mp4", poster: "/media/klippet/pauserommet-portrait.webp" },
  },
  megamo: {
    landscape: { src: "/media/klippet/megamo.mp4", poster: "/media/klippet/megamo.webp" },
    portrait: { src: "/media/klippet/megamo-portrait.mp4", poster: "/media/klippet/megamo-portrait.webp" },
  },
  ilden: {
    landscape: { src: "/media/klippet/ilden.mp4", poster: "/media/klippet/ilden.webp" },
    portrait: { src: "/media/klippet/ilden-portrait.mp4", poster: "/media/klippet/ilden-portrait.webp" },
  },
};

// The split screen after the projects: four works at once, in reading order. Each stands on a still and
// plays its passage under the pointer. Stills and passages are the owner's choice, cut from the finished films by
// scripts/encode-work-split.py; phones get a 4:5 reframe. A still is a frame from inside its passage, not its frame 0.
export const splitFilms = ["lalux", "utoya", "hoang", "pauserommet"] as const;
export type SplitFilm = (typeof splitFilms)[number];
const splitEdit = (id: SplitFilm) => ({
  src: `/media/klippet/split-${id}.mp4`, poster: `/media/klippet/split-${id}.webp`,
  mobileSrc: `/media/klippet/split-${id}-mobile.mp4`, mobilePoster: `/media/klippet/split-${id}-mobile.webp`,
});
export const splitMedia: Record<SplitFilm, ReturnType<typeof splitEdit>> = {
  lalux: splitEdit("lalux"), utoya: splitEdit("utoya"), hoang: splitEdit("hoang"), pauserommet: splitEdit("pauserommet"),
};

// Meaningful nonhero work placements, in reading order, including service stills.
// The approved selection reel, a project's own detail stills and related-work links
// are separate presentation roles, not additional principal placements here.
export const sitePlacements = {
  // The films programme, the projects shelf (JØNK, PUMA, Guangzhou), the split screen (its fourth film, Pauserommet, is
  // listed with the programme; the split screen shows another passage of it), then the services mixer (Film, Campaign with
  // Motionview's campaign shots, Social; its 3D source is the studio's own CGI reel).
  "/": [...programmeFilms, "jonk", "pakken", "guangzhou", "lalux", "utoya", "hoang", "passages", "the-team", "texyy"],
  // The index shows each service in its own work: a scope frame; two campaigns; and a launch, a sketch and a place, upright.
  "/services": ["pauserommet", "jonk-oskar-mathea", "pakken", "jonk-grorud", "darlig-taper", "tokyo"],
  // Each service page shows the films in its own `examples` (src/lib/services.ts).
  "/services/film": ["megamo", "fairlane", "pauserommet", "savastan", "jewels", "glans", "ilden", "grasrota"],
  "/services/kampanje": ["jonk-sheriff", "jonk-oskar-mathea", "jonk-oskar", "jonk-mathea", "jonk-smakstest", "jonk-brasil", "jonk-premien", "texyy", "jonk-mal", "jonk-apent", "pakken", "the-team"],
  "/services/sosialt": ["jonk-bjorvika", "darlig-taper", "hoang", "jonk-grorud", "jonk-10kr", "jonk-gulldressen", "jonk-kombo", "jonk-wingman", "brodre", "lokern", "tokyo", "gatelys"],
  "/services/3d-modellering": [],
  // The studio page shows the people behind 35MM, not a film.
  "/studio": [],
  "/contact": [],
} as const;
