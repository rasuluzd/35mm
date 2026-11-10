export type Copy = { nb: string; en: string };
const copy = (nb: string, en: string): Copy => ({ nb, en });

// Scope is based on the supplied brief. Nothing here names a client, a credit or a result the films don't show.
export const services = [
  {
    slug: "film", number: "01", type: "Film production",
    title: copy("Filmproduksjon", "Film production"), short: copy("Film", "Film"),
    lead: copy("Vi skriver idéen, filmer og klipper. Dere får en ferdig film i formatene dere trenger.", "We write the idea, shoot and edit. You get a finished film in the formats you need."),
    summary: copy("Reklamefilm, musikkvideo og kortfilm. Idé, regi, opptak og klipp.", "Commercials, music videos and short films. Idea, direction, shoot and edit."),
    delivery: [copy("Idé og konsept", "Idea and concept"), copy("Regi og opptak", "Direction and shoot"), copy("Klipp og ferdigstilling", "Edit and finishing"), copy("Versjoner og formater", "Versions and formats")],
    process: [copy("Hvert bilde planlegges før kamera ruller.", "Every shot is planned before the camera rolls."), copy("Vi ser bildet slik det blir, opptak for opptak.", "We see the picture as it will look, take by take."), copy("Dere kommenterer utkastene. Så låser vi filmen.", "You comment on the drafts. Then we lock the film.")],
    examples: ["pauserommet", "spillervinne"],
  },
  {
    slug: "kampanje", number: "02", type: "Campaign delivery",
    title: copy("Kampanjer", "Campaigns"), short: copy("Kampanje", "Campaign"),
    lead: copy("En hovedfilm og kortere klipp til nett, sosiale medier og skjermer i butikk.", "One main film and shorter cuts for web, social media and screens in store."),
    summary: copy("Kampanjefilm, produktfilm og versjoner til alle flater.", "Campaign films, product films and versions for every placement."),
    delivery: [copy("Kreativ retning", "Creative direction"), copy("Kampanje- og produktfilm", "Campaign and product films"), copy("Branded content", "Branded content"), copy("Klipp til hver kanal", "Edits for every channel")],
    process: [copy("Ett budskap, ett hovedbilde.", "One message, one key visual."), copy("Ett opptak, tre formater.", "One take, three formats."), copy("Alle filene, samlet bak én lenke.", "Every file, behind one link.")],
    examples: ["megamo", "jewels"],
  },
  {
    slug: "sosialt", number: "03", type: "Ongoing content",
    title: copy("Sosialt innhold", "Social content"), short: copy("Sosialt", "Social"),
    lead: copy("Reels og korte videoer hver måned. Én opptaksdag gir innhold til flere uker.", "Reels and short videos every month. One shoot day gives you content for weeks."),
    summary: copy("Reels, serier og løpende innhold til sosiale medier.", "Reels, series and ongoing content for social media."),
    delivery: [copy("Ideer til kortformat", "Short-form ideas"), copy("Reels og serier", "Reels and series"), copy("Én opptaksdag, mange publiseringer", "One shoot day, many posts"), copy("Nye klipp av eksisterende opptak", "New edits of existing footage")],
    process: [copy("Én opptaksdag kan fylle en uke.", "One shoot day can fill a week."), copy("Ingenting viktig havner under knappene i appen.", "Nothing important ends up under the app's buttons."), copy("Neste opptak planlegges mens dette publiseres.", "The next shoot is planned while this one goes out.")],
    examples: ["texyy", "brodre"],
  },
] as const;
export type Service = (typeof services)[number];
export function serviceBySlug(slug: string) { return services.find(service => service.slug === slug); }
export function serviceForWork(id: string) {
  if (["the-team", "jewels", "megamo", "pakken", "savastan", "glans"].includes(id)) return services[1];
  if (["texyy", "brodre", "darlig-taper", "lokern", "fairlane", "gatelys"].includes(id) || id.startsWith("jonk")) return services[2];
  return services[0];
}
