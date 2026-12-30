export type Copy = { nb: string; en: string };
const copy = (nb: string, en: string): Copy => ({ nb, en });

// What 35MM sells, from the owner's brief. Nothing here names a client, a credit or a result the films don't show.
// `lead` opens the service's page; `summary` is its line in search results, link previews, llms.txt and the index.
// `examples` are the works the page shows, in order; no work stands on two service pages.
export const services = [
  {
    slug: "film", number: "01", type: "Film production",
    title: copy("Filmproduksjon", "Film production"), short: copy("Film", "Film"),
    lead: copy("Vi skriver, regisserer, filmer og klipper selv. Idéen har de samme folkene rundt seg fra manus til siste klipp.", "We write, direct, shoot and edit in-house. The idea keeps the same people around it from script to final cut."),
    summary: copy("Reklamefilm, produktfilm og kortfilm. Idé, regi, opptak og klipp.", "Commercials, product films and short films. Idea, direction, shoot and edit."),
    examples: ["savastan", "megamo", "fairlane", "ilden"],
  },
  {
    slug: "kampanje", number: "02", type: "Campaign delivery",
    title: copy("Kampanjer", "Campaigns"), short: copy("Kampanje", "Campaign"),
    lead: copy("En kampanje er en idé folk kan bli med på: et lag å heie på, en kamp å vinne, en pakke alle vil ha. Vi lager alt den trenger, fra teaseren til siste video.", "A campaign is an idea people can be part of: a team to back, a match to win, a parcel everybody wants. We make everything it needs, from the teaser to the last video."),
    summary: copy("Hele kampanjer: idéen, teaseren, lanseringen og videoene som holder den i gang.", "Whole campaigns: the idea, the teaser, the launch and the videos that keep it going."),
    examples: ["jonk-sheriff", "jonk-oskar-mathea", "jonk-oskar", "jonk-mathea", "jonk-smakstest", "jonk-brasil", "jonk-premien", "texyy", "jonk-mal", "jonk-apent", "pakken", "the-team"],
  },
  {
    slug: "sosialt", number: "03", type: "Ongoing content",
    title: copy("Sosialt innhold", "Social content"), short: copy("Sosialt", "Social"),
    lead: copy("Folk scroller fort. Vi lager reels og serier de stopper for, måned etter måned.", "People scroll fast. We make reels and series they stop for, month after month."),
    summary: copy("Reels og serier til sosiale medier, måned etter måned.", "Reels and series for social media, month after month."),
    examples: ["jonk-wingman", "jonk-10kr", "jonk-burgerbygg"],
  },
] as const;
export type Service = (typeof services)[number];
export function serviceBySlug(slug: string) { return services.find(service => service.slug === slug); }
// Short films made for the feed. Like the JØNK reels, they are social content even though the page doesn't show them.
const madeForTheFeed = ["darlig-taper", "hoang", "brodre", "lokern", "tokyo", "gatelys", "in-the-matrix"];
/** What an enquiry about 3D is filed under: a page of its own (cgi-page.tsx), so it is not one of the services above. */
export const cgiType = "3D modelling";
const madeIn3d = ["nocco", "libre", "onitsuka-tiger", "eksentrisk"];
/** The service a film's "something like this?" enquiry is filed under. */
export function serviceForWork(id: string): { type: string } {
  if (madeIn3d.includes(id)) return { type: cgiType };
  if ((services[1].examples as readonly string[]).includes(id)) return services[1];
  if (id.startsWith("jonk") || madeForTheFeed.includes(id)) return services[2];
  return services[0];
}
