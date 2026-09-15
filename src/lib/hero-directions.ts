export type DirectionId = "hard-cut" | "portal" | "street-press" | "monolith" | "obsession";
export const directions = [
  { id: "hard-cut", number: "01", name: "Hard Cut", line: "Umulig å overse.", description: "Et angrep på likegyldigheten. Hele skjermen blir en trailer, med harde klipp, brutal typografi og et tempo som drar deg videre.", character: "Instinkt / tempo / gjennomslag", poster: "/media/court-opening.webp" },
  { id: "portal", number: "02", name: "Portal", line: "Ut av det vanlige.", description: "En flytende linse åpner et annet rom. Bildet bøyes og brytes mens du beveger deg over det. Nysgjerrighet før forklaring.", character: "Forundring / dybde / nye verdener", poster: "/media/night-opening.webp" },
  { id: "street-press", number: "03", name: "Street Press", line: "Lag litt støy.", description: "En plakatvegg som har våknet til liv. Rå klipp, skrå flater og trykksaker i bevegelse — tett på musikk, mote og kultur.", character: "Kultur / friksjon / personlighet", poster: "/media/street-opening.webp" },
  { id: "monolith", number: "04", name: "Monolith", line: "Tenk større.", description: "Et rom bygget av levende bilder. Skjermene åpner seg som en skulptur og gir ideen en fysisk størrelse.", character: "Skala / rom / ambisjon", poster: "/media/night-last.webp" },
  { id: "obsession", number: "05", name: "Obsession", line: "Noe blir værende.", description: "En hypnotisk tittelsekvens. Ekstreme nærbilder, dype skygger og stor, flytende skrift lar følelsen henge igjen.", character: "Nærvær / spenning / etterklang", poster: "/media/boxer-opening.webp" },
] as const;
export function getDirection(id: string) { return directions.find(direction => direction.id === id); }
