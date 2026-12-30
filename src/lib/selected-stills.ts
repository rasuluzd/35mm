// Public-site editorial stills. Source media stays intact for retained design previews.
const selectedStills: Readonly<Record<string, string>> = {
  "the-team": "/media/bildefelt/new-cut/the-team-portrait.webp",
  // The artist on the stairs, not the car in the dark that opens the film.
  spillervinne: "/media/frames/spillervinne-2.webp",
  // The product up close, cut wide from the masters (scripts/encode-ads.py): two of the ads are upright, and Nocco opens in the dark.
  nocco: "/media/films/nocco-share.webp",
  libre: "/media/films/libre-share.webp",
  "onitsuka-tiger": "/media/films/onitsuka-tiger-share.webp",
  eksentrisk: "/media/films/eksentrisk-share.webp",
};

export function selectedStillFor(id: string, fallback: string) {
  return selectedStills[id] ?? fallback;
}
