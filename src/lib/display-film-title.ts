// Display titles in natural casing for the public editorial surfaces.
// Ids, slugs and media paths keep their original working names (solstreif, jewels, passages …),
// so links and files stay stable while the visible title changes.
const titles: Record<string, string> = {
  ilden: "Ilden puster liv",
  tokyo: "Døgnåpent",
  oslo: "Øyekontakt",
  jewels: "Iskaldt",
  megamo: "Overhand",
  texyy: "Svarte hansker",
  "the-team": "Dør til dør",
  hoang: "Operation Deichman",
  brodre: "Brødre",
  "darlig-taper": "Dårlig taper",
  spillervinne: "Spiller for å vinne",
  lokern: "Lokern",
  pauserommet: "Pauserommet",
  passages: "Stille passasjer",
  solstreif: "Avreise",
};

export function displayFilmTitle(id: string, fallback?: string): string {
  return titles[id] || fallback || id;
}
