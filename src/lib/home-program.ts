// The homepage's three films, together in one picture after the hero: sport, a spec ad made in 3D, then night and fire. The owner's order.
export const programmeFilms = ["megamo", "onitsuka-tiger", "ilden"] as const;
export type ProgrammeFilm = (typeof programmeFilms)[number];
/** The one that is up first, at the owner's request: open and playing when the row comes into view; phones have it on top (klippet-work.css). */
export const openingFilm: ProgrammeFilm = "onitsuka-tiger";

// Silent 3:2 cuts from the source masters, straight cuts and real time, framed so the subject keeps to the middle: a film
// that waits beside the open one shows only that. Overhand: the red gloves, shadow boxing, the corner, sparring. Onitsuka
// Tiger: the heel, the sole, the laces, then the whole shoe. Ilden: the blue portrait, the court catching fire, the eye.
// scripts/encode-klippet.py cuts them, and a smaller file of each for phones, and records their posters.
const stripEdit = (id: ProgrammeFilm) => ({
  src: `/media/klippet/${id}-strip.mp4`, poster: `/media/klippet/${id}-strip.webp`,
  mobileSrc: `/media/klippet/${id}-strip-mobile.mp4`, mobilePoster: `/media/klippet/${id}-strip-mobile.webp`,
});
export const programmeMedia: Record<ProgrammeFilm, ReturnType<typeof stripEdit>> = {
  megamo: stripEdit("megamo"), "onitsuka-tiger": stripEdit("onitsuka-tiger"), ilden: stripEdit("ilden"),
};

// The split screen, the last thing before the contact: four works at once, in reading order. Each stands on a still and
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
  // The films programme, the service cards (Film with Gatelys, Social with
  // Villain and Nocco, Campaign with Motionview's newspaper; 3D is the studio's own forest), then the split screen.
  "/": [...programmeFilms, "gatelys", "jonk-villain", "nocco", "the-team", "lalux", "utoya", "hoang", "pauserommet"],
  // The index lights one service at a time, one take each: Film with Ilden puster liv, Campaign with Motionview, Social with
  // two reels side by side; its 3D is the studio's own grillz.
  "/services": ["ilden", "the-team", "jonk-burgerbygg", "jonk-gulldressen"],
  // Each service page shows the works in its own `examples` (src/lib/services.ts).
  "/services/film": ["savastan", "megamo", "fairlane", "ilden"],
  "/services/kampanje": ["jonk-sheriff", "jonk-oskar-mathea", "jonk-oskar", "jonk-mathea", "jonk-smakstest", "jonk-brasil", "jonk-premien", "texyy", "jonk-mal", "jonk-apent", "pakken", "the-team"],
  "/services/sosialt": ["jonk-wingman", "jonk-10kr", "jonk-burgerbygg"],
  // The three spec ads, the vignette, and three effects from the Lalux film in one cut (src/lib/cgi.ts); the other examples are the studio's own studies.
  "/services/3d-modellering": ["nocco", "libre", "onitsuka-tiger", "eksentrisk", "lalux"],
  "/contact": [],
} as const;
