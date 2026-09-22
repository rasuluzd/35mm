// Public-site editorial stills. Source media stays intact for retained design previews.
const selectedStills: Readonly<Record<string, string>> = {
  "the-team": "/media/bildefelt/new-cut/the-team-portrait.webp",
};

export function selectedStillFor(id: string, fallback: string) {
  return selectedStills[id] ?? fallback;
}
