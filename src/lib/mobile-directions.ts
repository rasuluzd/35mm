export const mobileDirections = [
  { id: "lysrom", name: "Lysrom", idea: "Store filmflater, myk typografi og lys som former rommet.", demonstration: "En original Blender-modell lyssatt som en produktfilm. Bytt mellom dagslys og scenelys.", color: "#e8d6e9" },
  { id: "sats", name: "Sats", idea: "Grafisk klipperytme, tette utsnitt og en leken, fysisk typografi.", demonstration: "Se lampen som modell, demonterte deler og ferdig produktvisualisering.", color: "#e5e5a4" },
  { id: "sjikt", name: "Sjikt", idea: "Opptak og digitale lag i én sammenhengende, asymmetrisk bildereise.", demonstration: "Et CGI-lag møter et eksisterende stillbilde. Begge lagene er synlige og kan sammenlignes.", color: "#c1d7ca" },
  { id: "etterklang", name: "Etterklang", idea: "Nære detaljer, lange bilder og en roligere, sanselig sekvens.", demonstration: "En regissert Blender-sekvens beveger kameraet fra materialets detaljer til hele objektet.", color: "#edbfbf" },
] as const;
export type MobileDirection = (typeof mobileDirections)[number]["id"];
export function isMobileDirection(input: string): input is MobileDirection { return mobileDirections.some(item => item.id === input); }
export const directionBase = (direction: MobileDirection) => `/utforsk/mobil/${direction}`;
export const mobileWork = ["the-team", "ilden", "jewels"] as const;
export const mobileServices = [
  { name: "Film", text: "Reklamefilm, musikkvideo og fortellinger. Fra idé og regi til opptak og ferdig klipp." },
  { name: "Kampanje", text: "Produktfilm og kampanjeinnhold. Ett uttrykk, planlagt for flere flater." },
  { name: "Sosialt innhold", text: "Reels, korte filmer og nye versjoner. Tilpasset kanalen og publikumet." },
  { name: "3D + VFX", text: "Blender-animasjon, 3D-modellering og digitale elementer i film. Fra objekt til ferdig bilde." },
] as const;
