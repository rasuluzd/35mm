// Public-site editorial stills. Source media stays intact for retained design previews.
const selectedStills: Readonly<Record<string, string>> = {
  "the-team": "/media/bildefelt/new-cut/the-team-portrait.webp",
  // The artist on the stairs, not the car in the dark that opens the film.
  spillervinne: "/media/frames/spillervinne-2.webp",
};

export function selectedStillFor(id: string, fallback: string) {
  return selectedStills[id] ?? fallback;
}
