export const directions = ["etterglod", "strom", "mellomrom"] as const;
export type Direction = typeof directions[number];
export type Palette = { id: string; nb: string; en: string; bg: string; fg: string; accent: string; soft: string; contrast: string };
export const directionNames: Record<Direction, { nb: string; en: string }> = {
  etterglod: { nb: "Etterglød", en: "Afterglow" },
  strom: { nb: "Strøm", en: "Current" },
  mellomrom: { nb: "Mellomrom", en: "In between" },
};
export const palettes: Record<Direction, Palette[]> = {
  etterglod: [
    { id: "glor", nb: "Glør", en: "Ember", bg: "#231210", fg: "#fff1db", accent: "#ff9366", soft: "#44241f", contrast: "#231210" },
    { id: "nattbla", nb: "Nattblå", en: "Midnight", bg: "#111d2a", fg: "#f1ecd9", accent: "#abd4e8", soft: "#243848", contrast: "#111d2a" },
    { id: "skog", nb: "Skog", en: "Forest", bg: "#142b27", fg: "#f5efd9", accent: "#cad889", soft: "#29493e", contrast: "#142b27" },
  ],
  strom: [
    { id: "syre", nb: "Syre", en: "Acid", bg: "#dce92d", fg: "#152a28", accent: "#1238eb", soft: "#f5f7b9", contrast: "#fff" },
    { id: "kobolt", nb: "Kobolt", en: "Cobalt", bg: "#243fee", fg: "#faf9e8", accent: "#d7f545", soft: "#182991", contrast: "#18212a" },
    { id: "korall", nb: "Korall", en: "Coral", bg: "#fc744a", fg: "#351915", accent: "#482cca", soft: "#ffd0b1", contrast: "#fff" },
  ],
  mellomrom: [
    { id: "plomme", nb: "Plomme", en: "Plum", bg: "#f1eee7", fg: "#33202e", accent: "#6e284c", soft: "#ddd6d1", contrast: "#fff" },
    { id: "salvie", nb: "Salvie", en: "Sage", bg: "#edf0e4", fg: "#213d30", accent: "#355b43", soft: "#d6dece", contrast: "#fff" },
    { id: "blekk", nb: "Blekk", en: "Ink", bg: "#e9edf4", fg: "#182b56", accent: "#243ac9", soft: "#cdd8e9", contrast: "#fff" },
  ],
};
