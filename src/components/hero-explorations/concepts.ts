export const heroConcepts = [
  { slug: "negativ", name: "Negativ", description: "Logoen blir en åpning inn i filmen.", mechanism: "Film i logoen · Bytt eksponering", poster: "/media/films/shadows-of-evil.webp" },
  { slug: "kontaktark", name: "Kontaktark", description: "Flere arbeider komponert som én bildeflate.", mechanism: "Ulike bildestørrelser · Direkte filmvalg", poster: "/media/films/the-team.webp" },
  { slug: "sidespor", name: "Sidespor", description: "En smal merkevarespalte møter stort høyformat.", mechanism: "Vertikal logo · Bytt film", poster: "/media/films/texyy-mobile.webp" },
  { slug: "kryssfelt", name: "Kryssfelt", description: "Skrå bildekutt bygger hele komposisjonen.", mechanism: "Diagonale flater · Klipp mellom filmer", poster: "/media/films/hoang.webp" },
  { slug: "panorering", name: "Panorering", description: "Et bredt filmfelt som fortsetter utenfor skjermen.", mechanism: "Sveip sidelengs · Behold filmens bredde", poster: "/media/films/pauserommet.webp" },
  { slug: "forskyvning", name: "Forskyvning", description: "Logoens forskyvning blir et system av bildeband.", mechanism: "Delte bildeband · Samle komposisjonen", poster: "/media/bildefelt/new-cut/hoang-escalator.webp" },
] as const;
export type HeroConceptSlug = typeof heroConcepts[number]["slug"];
export const heroRankingKey = "35mm-hero-ranking-v1";
export function savedHeroOrder(raw: string | null): HeroConceptSlug[] {
  const defaults = heroConcepts.map(item => item.slug);
  if (!raw) return defaults;
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value) || value.length !== defaults.length || new Set(value).size !== defaults.length) return defaults;
    return value.every(slug => defaults.includes(slug as HeroConceptSlug)) ? value as HeroConceptSlug[] : defaults;
  } catch { return defaults; }
}
