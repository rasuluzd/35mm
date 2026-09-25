export type Copy = { nb: string; en: string };
const copy = (nb: string, en: string): Copy => ({ nb, en });

// Scope is based on the supplied brief. Examples describe the visible work,
// not undocumented campaign packages, credits or commercial results.
export const services = [
  {
    slug: "film", number: "01", type: "Film production",
    title: copy("Filmproduksjon", "Film production"), short: copy("Film", "Film"),
    lead: copy("Fra første idé til ferdig film.", "From the first idea to the finished film."),
    intro: copy("Vi utvikler og produserer filmer for merkevarer, byråer og artister. Regi, opptak og etterarbeid planlegges sammen, med utgangspunkt i det filmen skal fortelle.", "We develop and produce films for brands, agencies and artists. Direction, shooting and post-production are planned together, around what the film needs to say."),
    summary: copy("Reklamefilm, musikkvideo og fortellende film. Idé, regi, opptak og etterarbeid.", "Commercials, music videos and narrative film. Concept, direction, shooting and post-production."),
    occasion: copy("Når én film skal bære ideen", "When one film needs to carry the idea"),
    occasionBody: copy("En ny låt, en lansering eller en fortelling dere vil gi mer plass. Vi kan utvikle konseptet med dere, eller produsere en idé som allerede er klar.", "A new track, a launch or a story that needs more room. We can develop the concept with you, or produce an idea that is already in place."),
    delivery: [copy("Konsept og visuell retning", "Concept and visual direction"), copy("Regi og filmopptak", "Direction and filming"), copy("Klipp og ferdigstilling", "Editing and finishing"), copy("Avtalte versjoner og formater", "Agreed versions and formats")],
    process: [copy("Vi avklarer idé, publikum, omfang og tidspunkt før vi lager en produksjonsplan.", "We agree on the idea, audience, scope and timing before planning the production."), copy("Opptakene planlegges rundt motiv, mennesker og steder. Det visuelle uttrykket følger filmen gjennom produksjonen.", "The shoot is planned around the subject, people and locations. The visual direction carries through the production."), copy("I klippen former vi tempo og fortelling. Dere ser gjennom avtalte utkast før filmen ferdigstilles.", "In the edit, we shape the pace and story. You review the agreed drafts before the film is finished.")],
    examples: ["pauserommet", "spillervinne"],
    evidence: [copy("Pauserommet bruker brede komposisjoner og skiftende steder til å bygge en fortelling.", "Pauserommet builds a narrative through wide compositions and changing locations."), copy("Spiller for å vinne kombinerer artist, miljø og nattlige scener i en musikkfilm.", "Spiller for å vinne brings together artist, surroundings and night scenes in a music film.")],
    contact: copy("Snakk med oss om filmen", "Talk to us about the film"),
  },
  {
    slug: "kampanje", number: "02", type: "Campaign delivery",
    title: copy("Kampanjeinnhold", "Campaign content"), short: copy("Kampanje", "Campaign"),
    lead: copy("Et tydelig uttrykk for det dere skal ut med.", "A clear expression for your next release."),
    intro: copy("Vi lager film og visuelt innhold til lanseringer, produkter og merkevarer. Hovedfilm og kortere versjoner planlegges som én produksjon, med plass til forskjellene mellom flatene.", "We make films and visual content for launches, products and brands. The main film and shorter versions are planned as one production, with room for the differences between channels."),
    summary: copy("Kampanjefilm, produktfilm og branded content. Planlagt for en lansering eller flere flater.", "Campaign films, product films and branded content. Planned for a launch or multiple channels."),
    occasion: copy("Fra budskap til publiseringsklart innhold", "From a message to content ready to publish"),
    occasionBody: copy("Dere har et produkt, et budskap eller en kampanje på vei. Vi jobber direkte med dere eller sammen med byrået deres, og finner en produksjon som passer planen.", "You have a product, a message or a campaign coming up. We work directly with you or alongside your agency to build a production that fits the plan."),
    delivery: [copy("Kreativ retning og produksjonsplan", "Creative direction and production plan"), copy("Kampanje- og produktfilm", "Campaign and product films"), copy("Branded content", "Branded content"), copy("Klipp til avtalte kanaler", "Edits for agreed channels")],
    process: [copy("Vi avklarer hva som skal frem, hvem som skal se det, og hvor innholdet skal brukes. Utgangspunktet kan være et produkt, et budskap eller en ferdig brief.", "We establish what needs to come across, who it is for and where it will appear. The starting point can be a product, a message or a finished brief."), copy("Vi planlegger opptak og versjoner sammen. Slik kan materialet dekke flere behov uten at alt må se likt ut.", "We plan the shoot and versions together, so the material can serve several needs without every edit looking the same."), copy("Dere får de filmene og formatene vi har avtalt, klare for deres publiseringsplan.", "You receive the agreed films and formats, ready for your publishing plan.")],
    examples: ["megamo", "jewels"],
    evidence: [copy("Overhand viser bekledning i bruk, med boksing, detaljer og tempo som en del av produktets uttrykk.", "Overhand shows apparel in use, with boxing, detail and pace as part of the product's expression."), copy("Filmen Iskaldt gir selve produktet hele oppmerksomheten gjennom rotasjon, lys og nærbilder.", "The film Iskaldt gives the product full attention through rotation, lighting and close-ups.")],
    contact: copy("Planlegg en produksjon med oss", "Plan a production with us"),
  },
  {
    slug: "sosialt", number: "03", type: "Ongoing content",
    title: copy("Innhold til sosiale kanaler", "Content for social channels"), short: copy("Sosialt", "Social"),
    lead: copy("Kort format. Gjennomtenkt fra start.", "Short form. Considered from the start."),
    intro: copy("Reels, korte filmer og innhold til sosiale kanaler. Vi planlegger idé, opptak og klipp etter hvor innholdet skal brukes — til ett slipp eller et løpende samarbeid.", "Reels, short films and content for social channels. We plan the idea, shoot and edit around where the work will appear — for one release or an ongoing collaboration."),
    summary: copy("Reels, korte filmer og løpende innhold. Laget for kanalen og publikumet som skal se det.", "Reels, short films and ongoing content. Made for the channel and the people watching."),
    occasion: copy("Enkeltstående eller over tid", "One release or an ongoing collaboration"),
    occasionBody: copy("Et konkret produkt, en kort fortelling eller flere publiseringer å planlegge. Vi hjelper dere å bestemme hva som bør filmes, hva som kan klippes videre, og hvilke formater som trengs.", "A specific product, a short story or several releases to plan. We help decide what to shoot, what can be re-edited and which formats are needed."),
    delivery: [copy("Ideer til korte formater", "Ideas for short formats"), copy("Reels og sosiale filmer", "Reels and social films"), copy("Opptak til flere publiseringer", "Shooting for multiple releases"), copy("Korte versjoner av eksisterende materiale", "Short edits of existing material")],
    process: [copy("Vi avklarer innhold, kanal og publiseringsrytme. En serie trenger en annen plan enn ett enkelt klipp.", "We agree on the content, channel and publishing rhythm. A series needs a different plan from a single edit."), copy("Vi tar høyde for bildeformat og tempo allerede i opptakene, i stedet for å presse alt inn i samme ramme etterpå.", "We consider aspect ratio and pace during the shoot, rather than forcing everything into the same frame afterwards."), copy("Vi leverer avtalte klipp og versjoner. Ved et løpende samarbeid planlegger vi neste opptak sammen.", "We deliver the agreed edits and versions. In an ongoing collaboration, we plan the next shoot together.")],
    examples: ["texyy", "brodre"],
    evidence: [copy("Svarte hansker: 18 sekunder i stående format, med burgeren og JØNK-tilbudet i sentrum.", "Svarte hansker: 18 seconds in a vertical frame, focused on the burger and the JØNK offer."), copy("Brødre viser en annen bruk av kortformat: en fortelling om venner, med plass til både dialog og bevegelse.", "Brødre shows another use of short form: a story about friends, with room for dialogue and movement.")],
    contact: copy("Snakk med oss om innhold", "Talk to us about content"),
  },
] as const;
export type Service = (typeof services)[number];
export function serviceBySlug(slug: string) { return services.find(service => service.slug === slug); }
export function serviceForWork(id: string) {
  if (["the-team", "jewels", "megamo"].includes(id)) return services[1];
  if (["texyy", "brodre", "darlig-taper", "lokern", "solstreif"].includes(id)) return services[2];
  return services[0];
}
