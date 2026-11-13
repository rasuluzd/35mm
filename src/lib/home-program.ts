// These are placements, not claims that separate edits belong to one campaign.
// The JØNK wall (one entry for twenty social clips) sits beside the campaigns; its clips are unlisted.
export const homeDirectory = ["the-team", "pakken", "jonk", "texyy", "fairlane", "savastan", "ilden", "jewels", "megamo", "grasrota", "spillervinne", "brodre", "pauserommet", "glans", "darlig-taper", "hoang", "tokyo", "guangzhou", "lokern", "gatelys", "passages"] as const;

// The hero's split screen rotates these five; none of them is placed again on the homepage.
// Each takes both half-screen planes in turn, so every hero edit is cut from shots whose subject sits mid-frame:
// Døgnåpent (night neon), Grasrota (the coach, Hadaoui, in the changing room), Fairlane (the car's details and its driver),
// Operation Deichman (the library escalators) and Dårlig taper (the court). Changes of film are straight cuts.
export const openingFilms = ["tokyo", "grasrota", "fairlane", "hoang", "darlig-taper"] as const;
// Hero-only loops cut by scripts/encode-klippet.py. Each poster is its loop's first frame; phones get a portrait reframe
// of the same shots. Tokyo: three neon streets held about 2.5 s each, no shop fronts, brands or product close-ups.
const heroEdit = (id: string) => ({
  src: `/media/klippet/${id}-hero.mp4`, poster: `/media/klippet/${id}-hero.webp`,
  mobileSrc: `/media/klippet/${id}-hero-mobile.mp4`, mobilePoster: `/media/klippet/${id}-hero-mobile.webp`,
});
export const openingEdits: Record<(typeof openingFilms)[number], { src: string; poster: string; mobileSrc: string; mobilePoster: string }> = {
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

// Meaningful nonhero work placements, in reading order, including service stills.
// The approved selection reel, a project's own detail stills and related-work links
// are separate presentation roles, not additional principal placements here.
export const sitePlacements = {
  // The films programme, the projects shelf (JØNK, PUMA, Guangzhou), then the services mixer (Film, Campaign with
  // Motionview's campaign shots, Social; its 3D source is the studio's own CGI reel).
  "/": [...programmeFilms, "jonk", "pakken", "guangzhou", "passages", "the-team", "texyy"],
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
