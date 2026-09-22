// Restore the supplied titles' natural casing on the public editorial surfaces.
// The original registry stays unchanged for retained historical direction previews.
const titles: Record<string, string> = {
  ilden: "Ilden puster liv",
  tokyo: "54 / Tokyo",
  oslo: "Oslo",
  jewels: "Grillz",
  megamo: "Overhand",
  texyy: "Helt texyy",
  "the-team": "The team",
  hoang: "Operation Deichman",
  brodre: "Brødre",
  "darlig-taper": "Dårlig taper",
  spillervinne: "Spiller for å vinne",
  lokern: "Lokern",
  pauserommet: "Pauserommet",
  passages: "Japan",
  solstreif: "Solstreif",
};

export function displayFilmTitle(id: string, fallback?: string): string {
  return titles[id] || fallback || id;
}
