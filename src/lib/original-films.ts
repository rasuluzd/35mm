import type { MediaAsset, Project, ProjectCategory } from "./projects";

type WorkEntry = {
  id: string; title: string; category: string; categoryNb: string;
  archiveCategory: ProjectCategory; duration: string; ratio: string; silent?: boolean;
  alt: string; detailAlt?: string; related?: string[]; mediaId?: string;
  // `wall`: a page of short clips with no film of its own. `partOf`: a clip on that wall, unlisted in the archive.
  wall?: true; partOf?: string;
  // `player`: the version the player shows, when the previews are cut from another one.
  player?: string;
};

// Display names describe supplied edits, without inferring clients, credits or years.
// The original six positions stay stable for retained direction previews.
const entries: WorkEntry[] = [
  { id: "ilden", title: "Ilden puster liv", category: "Short film", categoryNb: "Kortfilm", archiveCategory: "Culture", duration: "1:36", ratio: "16 / 9", alt: "A figure in warm light stands before a blue gate, surrounded by fire.", detailAlt: "A face in warm light in Ilden puster liv.", related: ["pauserommet", "spillervinne"] },
  { id: "tokyo", title: "Døgnåpent", category: "City portrait / Tokyo", categoryNb: "Byportrett / Tokyo", archiveCategory: "Portrait", duration: "0:20", ratio: "391 / 270", alt: "People and illuminated signs on a street in Tokyo.", detailAlt: "Pedestrians passing the camera in Tokyo.", related: ["passages", "hoang"] },
  { id: "megamo", title: "Overhand", category: "Sport / Apparel", categoryNb: "Sport / Bekledning", archiveCategory: "Commercial", duration: "0:31", ratio: "391 / 270", alt: "Boxers training in Overhand apparel, surrounded by red ring ropes.", detailAlt: "Two boxers spar in headguards and gloves inside a boxing ring.", related: ["the-team", "darlig-taper"] },
  { id: "texyy", title: "Helt Texas", category: "JØNK / Social", categoryNb: "JØNK / Sosialt innhold", archiveCategory: "Campaign", duration: "0:18", ratio: "9 / 16", alt: "A freshly assembled burger filmed up close in a kitchen.", detailAlt: "A burger held in a gloved hand in a kitchen.", related: ["the-team", "jonk"] },
  { id: "the-team", title: "Motionview", category: "Motionview × Festningen / Campaign", categoryNb: "Motionview × Festningen / Kampanje", archiveCategory: "Campaign", duration: "0:38", ratio: "5 / 4", alt: "Streetwear portraits and turquoise clothing against orange graphic backgrounds.", detailAlt: "Two models and clothing cutouts arranged against an orange background.", related: ["megamo", "texyy"] },
  { id: "hoang", title: "Operation Deichman", category: "Portrait", categoryNb: "Portrett", archiveCategory: "Portrait", duration: "0:20", ratio: "391 / 270", alt: "A man in dark clothing and sunglasses among escalators and library shelves.", detailAlt: "A man seen from above among the diagonal lines of escalators.", related: ["tokyo", "the-team"] },
  { id: "brodre", title: "Brødre", category: "Short-form", categoryNb: "Kortformat", archiveCategory: "Culture", duration: "0:54", ratio: "391 / 270", alt: "Friends run, ride a scooter and walk together on an Oslo street.", detailAlt: "A close-up of a man wearing sunglasses on a city street.", related: ["darlig-taper", "lokern"] },
  { id: "darlig-taper", title: "Dårlig taper", category: "Short-form", categoryNb: "Kortformat", archiveCategory: "Culture", duration: "0:53", ratio: "5 / 4", alt: "Friends playing basketball on an outdoor court in warm evening light.", detailAlt: "A basketball drops through the hoop, seen from below.", related: ["brodre", "megamo"] },
  { id: "spillervinne", title: "Spiller for å vinne", category: "Short film", categoryNb: "Kortfilm", archiveCategory: "Culture", duration: "1:00", ratio: "16 / 9", alt: "A white car at night and a hooded man moving through a lit passage.", detailAlt: "A hooded man beneath the lights outside a building at night.", related: ["ilden", "pauserommet"] },
  { id: "lokern", title: "Lokern", category: "Short-form", categoryNb: "Kortformat", archiveCategory: "Culture", duration: "0:20", ratio: "16 / 9", alt: "A man waits by a lamp-lit footpath and a blue doorway at night.", detailAlt: "A close-up of a diamond bracelet under blue and red light.", related: ["brodre", "spillervinne"] },
  { id: "pauserommet", title: "Pauserommet", category: "Short film", categoryNb: "Kortfilm", archiveCategory: "Culture", duration: "1:15", ratio: "64 / 27", player: "pauserommet-text", alt: "People cross the frame in front of a tall wall covered with climbing plants.", detailAlt: "An overhead view of a man on a paved path beside outdoor steps.", related: ["ilden", "spillervinne"] },
  { id: "passages", silent: true, title: "Stille passasjer", category: "Visual essay / Japan", categoryNb: "Visuelt essay / Japan", archiveCategory: "Atmosphere", duration: "0:14", ratio: "16 / 9", alt: "Green hills, a rickshaw, Tokyo neon and a train crossing beside the sea.", detailAlt: "A train passes a coastal crossing in the blue light of dusk.", related: ["tokyo", "hoang"] },
  { id: "fairlane", title: "Fairlane", category: "Car / Portrait", categoryNb: "Bil / Portrett", archiveCategory: "Portrait", duration: "0:34", ratio: "16 / 9", alt: "A two-tone vintage Ford Fairlane on a tree-lined country road.", detailAlt: "The driver smiles through the window of the Fairlane.", related: ["savastan", "pauserommet"] },
  { id: "pakken", title: "Pakken", category: "Sport / PUMA", categoryNb: "Sport / PUMA", archiveCategory: "Commercial", duration: "1:17", ratio: "16 / 9", alt: "Friends in dark tracksuits move through a courtyard between Oslo apartment blocks.", detailAlt: "A suede sneaker steps out of its box on the asphalt.", related: ["megamo", "savastan"] },
  { id: "savastan", title: "Savastan", category: "Fashion / Apparel", categoryNb: "Mote / Klær", archiveCategory: "Fashion", duration: "0:58", ratio: "4 / 3", alt: "A man in a chain and hoodie smiles on an Oslo street.", detailAlt: "A navy track jacket with a red stripe and the Savastan script.", related: ["pakken", "the-team"] },
  { id: "grasrota", title: "Grasrota", category: "Football", categoryNb: "Fotball", archiveCategory: "Culture", duration: "1:29", ratio: "16 / 9", alt: "Young footballers jog across a pitch in blue kit.", detailAlt: "A coach draws up the plan on a whiteboard in the changing room.", related: ["darlig-taper", "brodre"] },
  { id: "glans", title: "Glans", category: "Jewellery / Lalux", categoryNb: "Smykker / Lalux", archiveCategory: "Commercial", duration: "0:17", ratio: "16 / 9", alt: "An iced-out pendant on a chain catches the light in a dark room.", detailAlt: "Diamond-set rings on a hand in low light.", related: ["lalux", "flamme"] },
  { id: "gatelys", title: "Gatelys", category: "Portrait / Night", categoryNb: "Portrett / Natt", archiveCategory: "Portrait", duration: "0:09", ratio: "16 / 9", alt: "A man stands alone under a streetlight in a dark garden.", detailAlt: "A close face looks up into the night.", related: ["lokern", "ilden"] },
  { id: "osaka", title: "Osaka", category: "City portrait / Osaka", categoryNb: "Byportrett / Osaka", archiveCategory: "Portrait", duration: "0:29", ratio: "16 / 9", alt: "Shoppers walk under signs and banners on a sunny street in Osaka.", detailAlt: "Neon billboards and a crowd by the canal at night in Osaka.", related: ["tokyo", "passages"] },
  { id: "utoya", silent: true, title: "Utøya", category: "Documentary", categoryNb: "Dokumentar", archiveCategory: "Documentary", duration: "0:19", ratio: "16 / 9", alt: "Two men walk across Utøya and stop by the water among the pines.", detailAlt: "Red roses on the rocks by the water.", related: ["grasrota", "brodre"] },
  { id: "flamme", title: "Flamme", category: "Apparel / Espoil Hope", categoryNb: "Klær / Espoil Hope", archiveCategory: "Fashion", duration: "0:16", ratio: "4 / 3", alt: "A newspaper headlined Take Over burns on the paving stones.", detailAlt: "Four men in grey and black tracksuits on outdoor steps at night.", related: ["savastan", "pakken"] },
  { id: "lalux", title: "Lalux", category: "Jewellery / Lalux", categoryNb: "Smykker / Lalux", archiveCategory: "Commercial", duration: "0:45", ratio: "4 / 3", alt: "A man in sunglasses grins and shows his grillz in a purple jewellery shop.", detailAlt: "A diamond-set ring turns against black.", related: ["glans", "flamme"] },
  { id: "in-the-matrix", title: "In the Matrix", category: "Commercial", categoryNb: "Reklame", archiveCategory: "Commercial", duration: "0:21", ratio: "9 / 16", alt: "A man in a beanie and wired earphones looks up on a lit street at night, with sound waves in the air around him.", related: ["spillervinne", "gatelys"] },
  // The owner's spec ads in 3D (scripts/encode-ads.py): real brands' marks, but nobody ordered them, so that is what they are filed as.
  { id: "nocco", title: "Nocco", category: "Spec ad", categoryNb: "Spec ad", archiveCategory: "Commercial", duration: "0:17", ratio: "9 / 16", alt: "A cold can of Nocco with drops all over it stands on ice against turquoise light.", related: ["libre", "onitsuka-tiger"] },
  { id: "libre", title: "Libre", category: "Spec ad", categoryNb: "Spec ad", archiveCategory: "Commercial", duration: "0:24", ratio: "9 / 16", alt: "A perfume bottle with gold letters on wet stone, with white orange blossoms falling around it.", related: ["nocco", "onitsuka-tiger"] },
  { id: "onitsuka-tiger", title: "Onitsuka Tiger", category: "Spec ad", categoryNb: "Spec ad", archiveCategory: "Commercial", duration: "0:15", ratio: "16 / 9", alt: "A yellow running shoe with black stripes turns in the air against a yellow ground.", related: ["eksentrisk", "nocco"] },
  // The vignette a production company opens its films with.
  { id: "eksentrisk", silent: true, title: "Eksentrisk", category: "Ident", categoryNb: "Vignette", archiveCategory: "Commercial", duration: "0:17", ratio: "16 / 9", alt: "A golden film strip with moving pictures in its frames winds into a spiral above the name Eksentrisk.", related: ["onitsuka-tiger", "nocco"] },
  // Seventeen silent shots with a page of their own (src/lib/guangzhou.ts); the length is all of them end to end.
  { id: "guangzhou", wall: true, silent: true, title: "Guangzhou", category: "City portrait / Guangzhou", categoryNb: "Byportrett / Guangzhou", archiveCategory: "Atmosphere", duration: "0:55", ratio: "16 / 9", alt: "Two riders in helmets and reflective vests on a motorcycle in front of an orange door.", related: ["tokyo", "passages"] },
  { id: "jonk", wall: true, title: "JØNK", category: "JØNK / Social content", categoryNb: "JØNK / Sosialt innhold", archiveCategory: "Campaign", duration: "25 × 9:16", ratio: "9 / 16", alt: "Burgers, milkshakes, a gold suit and Norway shirts: quick cuts from JØNK's social videos.", related: ["texyy"] },
  // The JØNK wall's clips (src/lib/jonk.ts sets their order on the page).
  ...([
    ["jonk-oskar-mathea", "Oskar × Mathea", "0:50", "Two hosts present a new burger in front of a JØNK restaurant."],
    ["jonk-sheriff", "Ny sheriff i byen", "0:12", "A burger and fries, then a yellow card announcing a new sheriff in town."],
    ["jonk-oskar", "Oskars burger", "0:09", "Mustard, ketchup and a glossy bun land on a stacked burger."],
    ["jonk-mathea", "Matheas burger", "0:11", "Sauce, crispy chicken and cheese are built into a burger."],
    ["jonk-smakstest", "Smakstesten", "0:52", "Two people taste burgers at a table under a large portrait."],
    ["jonk-brasil", "Norge mot Brasil", "0:22", "A host in a red Norway shirt with a microphone outside JØNK."],
    ["jonk-mal", "Mål", "0:15", "A goal on a phone screen, then a burger box opens."],
    ["jonk-premien", "Premien", "0:36", "An animated football flies into a goal and a burger appears."],
    ["jonk-apent", "Åpent til 02", "0:17", "A host in a red football shirt announces late opening hours in a kitchen."],
    ["jonk-grorud", "Åpnet på Grorud", "0:37", "A new JØNK restaurant with yellow walls, a lit sign and fries in the kitchen."],
    ["jonk-10kr", "Burger for 10 kr", "0:15", "A host in sunglasses holds up a cheeseburger outside JØNK."],
    ["jonk-gulldressen", "Gulldressen", "0:49", "A man in a gold suit walks through a crowd at an event."],
    ["jonk-intervju", "Intervjuet", "0:53", "A man in a gold suit is interviewed with a microphone in a kitchen."],
    ["jonk-bjorvika", "Bjørvika", "0:35", "Pink balloons and stacks of green JØNK boxes at a waterfront event."],
    ["jonk-wingman", "Fried Wingman", "0:04", "An animated fried chicken burger lands on a yellow background."],
    ["jonk-villain", "Villain", "0:24", "A man in a beanie bites into a burger in green light, then turns towards the camera."],
    ["jonk-appen", "Bestill i appen", "0:14", "A tray with a burger, onion rings and a cola, labelled by a cursor."],
    ["jonk-kombo", "Kombo", "0:10", "A burger, a milkshake and chicken fries swap places on a tray."],
    ["jonk-milkshake", "Milkshakes", "0:16", "Three milkshakes in a row on a counter."],
    ["jonk-chicken", "Chicken & fries", "0:07", "A gloved hand holds a box of loaded chicken fries."],
    ["jonk-gunshot", "Gunshot", "0:21", "A guest reads the menu at JØNK and eats under the neon sign."],
    ["jonk-kjokken", "Kjøkkenet", "0:24", "Patties on the grill, sliced jalapeños and loaded fries in JØNK's kitchen."],
    ["jonk-burgerbygg", "Burgerbygg", "0:35", "Gloved hands build burgers layer by layer on green paper against black."],
    ["jonk-brettet", "Brettet", "0:08", "A tray with a burger, crinkle fries, onion rings and a Solo slides across a green backdrop."],
  ] as const).map(([id, title, duration, alt]): WorkEntry => ({ id, partOf: "jonk", title, duration, alt, silent: id === "jonk-wingman" || undefined,
    category: "JØNK / Social", categoryNb: "JØNK / Sosialt innhold", archiveCategory: "Campaign", ratio: id === "jonk-brettet" ? "4 / 3" : ["jonk-milkshake", "jonk-chicken"].includes(id) ? "135 / 256" : "9 / 16" })),
];

export const originalFilms = entries.map((item) => {
  const base = `/media/films/${item.mediaId || item.id}`;
  // A wall clip only ever shows as a small phone, so its preview is the small cut on every screen.
  const media: MediaAsset = { src: item.partOf ? `${base}-mobile.mp4` : `${base}.mp4`, mobileSrc: `${base}-mobile.mp4`, poster: `${base}.webp`, mobilePoster: `${base}-mobile.webp`, aspectRatio: item.ratio, position: "50% 50%", mobilePosition: "50% 50%", alt: item.alt, status: "final" };
  const full = item.player ? `/media/films/${item.player}-full` : `${base}-full`;
  const film: MediaAsset | undefined = item.wall ? undefined : { ...media, src: `${full}.mp4`, mobileSrc: item.player ? undefined : `${full}-mobile.mp4` };
  return { ...item, title: item.title.toLocaleUpperCase("nb-NO"), media, film, detail: `${base}-detail.webp` };
});
export type OriginalFilm = (typeof originalFilms)[number];
/** What stands in small print by an ad nobody ordered: on the 3D page, on its own page and in the player. The owner's words. */
export const specAdNote = { en: "Independent spec ad by 35MM.", nb: "Selvinitiert reklamekonsept produsert av 35MM." };
export const isSpecAd = (film: { category: string }) => film.category === "Spec ad";
export function originalFilm(id: string): OriginalFilm {
  const item = originalFilms.find((project) => project.id === id);
  if (!item) throw new Error(`Unknown work: ${id}`);
  return item;
}
export const originalProjects: Project[] = originalFilms.map((item) => ({
  slug: item.id, title: item.title, category: item.archiveCategory,
  description: item.title, note: "", palette: "#171a1b",
  directors: [], production: [], authorship: [], tags: [item.category],
  formats: [item.ratio === "9 / 16" ? "Portrait" : "Landscape"],
  featured: true, featuredOrder: ["ilden", "the-team", "fairlane", "megamo", "texyy", "spillervinne", "pauserommet", "hoang", "tokyo", "brodre", "darlig-taper", "lokern", "passages"].indexOf(item.id), archiveStatus: item.partOf ? "unlisted" : "published", relatedSlugs: item.related || [],
  modules: [], hero: item.media, film: item.film,
  stills: [{ src: item.detail, alt: item.detailAlt ?? item.alt, aspectRatio: item.ratio }],
  alternateCuts: [], bts: [], credits: [], vfxCredits: [], postCredits: [], socialImage: `/media/social/${item.id}.jpg`,
}));


